[CmdletBinding()]
param(
    [Parameter(Mandatory)]
    [string] $DumpPath,

    [ValidatePattern('^[a-z][a-z0-9_]{0,62}$')]
    [string] $RestoreTo,

    [string] $ProjectName,
    [string] $EnvFile,
    [string] $Docker = 'docker'
)

$ErrorActionPreference = 'Stop'
$composeOptions = @('compose')
if ($ProjectName) { $composeOptions += @('-p', $ProjectName) }
if ($EnvFile) { $composeOptions += @('--env-file', $EnvFile) }

function Invoke-Compose([string[]] $CommandArgs) {
    & $Docker @composeOptions @CommandArgs
    if ($LASTEXITCODE -ne 0) {
        throw "Docker Compose завершился с кодом $LASTEXITCODE."
    }
}

$localPath = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($DumpPath)
$dbUser = (Invoke-Compose @('exec', '-T', 'db', 'printenv', 'POSTGRES_USER')).Trim()
$remotePath = "/tmp/khvostoteka-$([Guid]::NewGuid().ToString('N')).dump"

if ($RestoreTo) {
    if (!(Test-Path -LiteralPath $localPath -PathType Leaf)) {
        throw "Файл копии не найден: $localPath"
    }
    Invoke-Compose @('cp', $localPath, "db:$remotePath")
    try {
        Invoke-Compose @('exec', '-T', 'db', 'createdb', '-U', $dbUser, $RestoreTo)
        Invoke-Compose @('exec', '-T', 'db', 'pg_restore', '-U', $dbUser, '-d', $RestoreTo, '--single-transaction', $remotePath)
        Write-Output "Копия восстановлена в базу $RestoreTo."
    } finally {
        & $Docker @composeOptions exec -T db rm -f -- $remotePath
    }
} else {
    if (Test-Path -LiteralPath $localPath) {
        throw "Уже существует файл: $localPath"
    }
    $dbName = (Invoke-Compose @('exec', '-T', 'db', 'printenv', 'POSTGRES_DB')).Trim()
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $localPath) | Out-Null
    try {
        Invoke-Compose @('exec', '-T', 'db', 'pg_dump', '-U', $dbUser, '-d', $dbName, '-Fc', '-f', $remotePath)
        Invoke-Compose @('cp', "db:$remotePath", $localPath)
        Write-Output "Копия сохранена в $localPath."
    } finally {
        & $Docker @composeOptions exec -T db rm -f -- $remotePath
    }
}
