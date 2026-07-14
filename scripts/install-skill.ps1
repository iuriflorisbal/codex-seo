[CmdletBinding()]
param(
    [ValidateSet('user', 'project')]
    [string]$Scope = 'user',

    [string]$ProjectPath = (Get-Location).Path,

    [switch]$Force
)

$ErrorActionPreference = 'Stop'
$source = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\.agents\skills\seo-auditor'))

if (-not (Test-Path -LiteralPath (Join-Path $source 'SKILL.md') -PathType Leaf)) {
    throw "Skill de origem não encontrada em: $source"
}

if ($Scope -eq 'user') {
    $targetRoot = [System.IO.Path]::GetFullPath((Join-Path $HOME '.agents\skills'))
} else {
    if (-not (Test-Path -LiteralPath $ProjectPath -PathType Container)) {
        throw "Diretório de projeto não encontrado: $ProjectPath"
    }
    $resolvedProject = (Resolve-Path -LiteralPath $ProjectPath).Path
    $targetRoot = [System.IO.Path]::GetFullPath((Join-Path $resolvedProject '.agents\skills'))
}

$target = [System.IO.Path]::GetFullPath((Join-Path $targetRoot 'seo-auditor'))
$rootPrefix = $targetRoot.TrimEnd([System.IO.Path]::DirectorySeparatorChar) + [System.IO.Path]::DirectorySeparatorChar
if (-not $target.StartsWith($rootPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
    throw "Destino inválido: $target"
}

if (Test-Path -LiteralPath $target) {
    if (-not $Force) {
        throw "A skill já existe em $target. Use -Force para substituí-la."
    }
    Remove-Item -LiteralPath $target -Recurse -Force
}

New-Item -ItemType Directory -Path $target -Force | Out-Null
Get-ChildItem -LiteralPath $source -Force | Copy-Item -Destination $target -Recurse -Force
Write-Host "seo-auditor instalada em $target"
Write-Host 'Abra uma nova tarefa ou reinicie o Codex se a skill não aparecer.'
