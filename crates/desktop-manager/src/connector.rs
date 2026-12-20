//! Optional, per-user cloudflared install. Never invoked by polling, startup or login.
use crate::{core, storage::private_dir};
use anyhow::{bail, Context, Result};
use sha2::{Digest, Sha256};
use std::{
    io::{self, Read, Seek},
    path::{Path, PathBuf},
    time::Duration,
};
use tempfile::NamedTempFile;

const VERSION: &str = "2026.12.2";
const MAX_DOWNLOAD: u64 = 64 * 1024 * 1024;

// SHA-256 of the published assets (including the archive wrapper on macOS).
// https://api.github.com/repos/cloudflare/cloudflared/releases/tags/2026.12.2
fn release(os: &str, arch: &str) -> Option<(&'static str, &'static str)> {
    Some(match (os, arch) {
        ("linux", "x86_64") => (
            "cloudflared-linux-amd64",
            "758796d8fdea3c095a6899865e50a7a80b99d12d63a6e0e881ac14dcb1da51c2",
        ),
        ("windows", "x86_64") => (
            "cloudflared-windows-amd64.exe",
            "6957105acaf646bd45a85f651057bde93738a7124dc41d6324f8abfe530a7264",
        ),
        ("macos", "aarch64") => (
            "cloudflared-darwin-arm64.tgz",
            "9a01239dc2fbdb1af4b7ea7230db612069ae2e6a2ca4466ee70e18b04b7156e3",
        ),
        ("macos", "x86_64") => (
            "cloudflared-darwin-amd64.tgz",
            "f64432dc7b116f78f70853900cc2bb2fd8bc2d9b38acd704b23dcdce2cacfa97",
        ),
        _ => return None,
    })
}

fn platform() -> Option<(&'static str, &'static str)> {
    release(std::env::consts::OS, std::env::consts::ARCH)
}

pub(crate) fn install_version() -> Option<&'static str> {
    platform().map(|_| VERSION)
}

fn destination(home: &Path) -> PathBuf {
    home.join("connectors").join(format!(
        "cloudflared-{VERSION}{}",
        std::env::consts::EXE_SUFFIX
    ))
}

fn managed(home: &Path) -> Option<PathBuf> {
    let path = destination(home);
    (!path.parent()?.is_symlink() && !path.is_symlink() && core::is_executable_file(&path))
        .then_some(path)
}

pub(crate) fn find(home: &Path) -> Option<PathBuf> {
    core::find_program("cloudflared").or_else(|| managed(home))
}

pub(crate) fn install(home: &Path) -> Result<()> {
    if find(home).is_some() {
        return Ok(());
    }
    let (name, digest) =
        platform().context("Use the Cloudflare installation instructions for this platform.")?;
    let mut client = reqwest::blocking::Client::builder()
        .https_only(true)
        .connect_timeout(Duration::from_secs(60))
        .timeout(Duration::from_secs(180));
    // Honor an existing corporate CA bundle for this download, as uv does.
    // Neither the trust store nor client settings for MCP requests change.
    if let Some(path) = std::env::var_os("SSL_CERT_FILE").filter(|p| !p.is_empty()) {
        let pem = std::fs::read(path).context("Could not read the CA bundle in SSL_CERT_FILE")?;
        for cert in reqwest::Certificate::from_pem_bundle(&pem)? {
            client = client.add_root_certificate(cert);
        }
    }
    let response = client
        .build()?
        .get(format!(
            "https://github.com/cloudflare/cloudflared/releases/download/{VERSION}/{name}"
        ))
        .send()
        .and_then(|r| r.error_for_status())
        .map_err(|_| {
            anyhow::anyhow!(
                "Could not download cloudflared. Check your connection or install it manually."
            )
        })?;
    stage(home, response, name, digest)
}

fn stage(home: &Path, bytes: impl Read, name: &str, digest: &str) -> Result<()> {
    let directory = home.join("connectors");
    private_dir(&directory)?;
    let mut file = NamedTempFile::new_in(&directory)?;
    if io::copy(&mut bytes.take(MAX_DOWNLOAD + 1), &mut file)? > MAX_DOWNLOAD {
        bail!("The cloudflared download is too large. Nothing was installed.");
    }
    file.rewind()?;
    let mut hash = Sha256::new();
    io::copy(&mut file, &mut hash)?;
    if format!("{:x}", hash.finalize()) != digest {
        bail!("Cloudflare download failed verification. Nothing was installed.");
    }
    // Apple's system tar streams just this verified member, never archive paths.
    if name.ends_with(".tgz") {
        let binary = NamedTempFile::new_in(&directory)?;
        let status = std::process::Command::new("/usr/bin/tar")
            .env_clear()
            .args(["-xOzf"])
            .arg(file.path())
            .arg("cloudflared")
            .stdout(binary.as_file().try_clone()?)
            .status()?;
        if !status.success() || binary.as_file().metadata()?.len() == 0 {
            bail!("Could not unpack cloudflared. Nothing was installed.");
        }
        file = binary;
    }
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        file.as_file()
            .set_permissions(std::fs::Permissions::from_mode(0o700))?;
    }
    file.as_file().sync_all()?;
    file.persist(destination(home)).map_err(|e| e.error)?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn platform_allowlist_and_atomic_install() -> Result<()> {
        assert!(release("windows", "aarch64").is_none());
        assert!(release("macos", "aarch64").unwrap().0.ends_with(".tgz"));
        let temp = tempfile::tempdir()?;
        let home = temp.path();
        let bytes = b"test-only fixture";
        let digest = format!("{:x}", Sha256::digest(bytes));
        stage(home, &bytes[..], "test", &digest)?;
        let path = managed(home).unwrap();
        assert!(stage(home, &b"incomplete"[..], "test", &digest).is_err());
        assert_eq!(std::fs::read(&path)?, bytes);
        assert_eq!(path.parent().unwrap().read_dir()?.count(), 1);
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            assert_eq!(path.metadata()?.permissions().mode() & 0o777, 0o700);
        }
        Ok(())
    }

    #[cfg(unix)]
    #[test]
    fn refuses_redirected_connector_storage() -> Result<()> {
        use std::os::unix::fs::symlink;
        let temp = tempfile::tempdir()?;
        let other = tempfile::tempdir()?;
        symlink(other.path(), temp.path().join("connectors"))?;
        let bytes = b"fixture";
        let digest = format!("{:x}", Sha256::digest(bytes));
        assert!(stage(temp.path(), &bytes[..], "test", &digest).is_err());
        assert!(managed(temp.path()).is_none());
        assert_eq!(other.path().read_dir()?.count(), 0);
        Ok(())
    }

    #[test]
    #[ignore = "requires official Cloudflare assets in DESKTOP_CLOUDFLARED_ASSETS and /usr/bin/tar"]
    fn official_archives_install_without_running_a_tunnel() -> Result<()> {
        let assets = PathBuf::from(std::env::var("DESKTOP_CLOUDFLARED_ASSETS")?);
        for (os, arch) in [
            ("linux", "x86_64"),
            ("windows", "x86_64"),
            ("macos", "aarch64"),
            ("macos", "x86_64"),
        ] {
            let (name, digest) = release(os, arch).unwrap();
            let temp = tempfile::tempdir()?;
            stage(
                temp.path(),
                std::fs::File::open(assets.join(name))?,
                name,
                digest,
            )?;
            assert!(managed(temp.path()).is_some(), "{name}");
        }
        Ok(())
    }
}
