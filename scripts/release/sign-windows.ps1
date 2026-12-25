# Signs one Windows file with the organisation's code-signing certificate.
# Tauri calls this for the app and its installer when the build uses
# src-tauri/tauri.codesign.conf.json. This is separate from updater signing.
# Setup: docs/DESKTOP_UPDATES.md, "Windows code signing".
param([Parameter(Mandatory = $true)][string]$File)
$ErrorActionPreference = 'Stop'

switch ($env:WINDOWS_CODE_SIGNING) {
  'azure' {
    # Reads AZURE_CLIENT_ID, AZURE_CLIENT_SECRET, AZURE_TENANT_ID,
    # AZURE_ARTIFACT_SIGNING_ACCOUNT and AZURE_ARTIFACT_SIGNING_CERTIFICATE_PROFILE.
    artifact-signing-cli --endpoint $env:AZURE_ARTIFACT_SIGNING_ENDPOINT --description 'Smart School Suite' $File
    if ($LASTEXITCODE -ne 0) { throw "Signing failed for $File" }
  }
  default { throw "WINDOWS_CODE_SIGNING is '$env:WINDOWS_CODE_SIGNING'; supported: azure" }
}
