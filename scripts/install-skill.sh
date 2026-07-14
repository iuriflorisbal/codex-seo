#!/usr/bin/env bash
set -euo pipefail

scope="${1:-user}"
project_path="${2:-$PWD}"
force="${3:-}"
script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
source_dir="$(cd -- "$script_dir/../.agents/skills/seo-auditor" && pwd)"

case "$scope" in
  user)
    target_root="$HOME/.agents/skills"
    ;;
  project)
    if [[ ! -d "$project_path" ]]; then
      echo "Diretório de projeto não encontrado: $project_path" >&2
      exit 1
    fi
    target_root="$(cd -- "$project_path" && pwd)/.agents/skills"
    ;;
  *)
    echo "Uso: bash scripts/install-skill.sh [user|project] [caminho-do-projeto] [--force]" >&2
    exit 1
    ;;
esac

target="$target_root/seo-auditor"
if [[ -e "$target" ]]; then
  if [[ "$force" != "--force" ]]; then
    echo "A skill já existe em $target. Use --force para substituí-la." >&2
    exit 1
  fi
  case "$target" in
    "$target_root/seo-auditor") rm -rf -- "$target" ;;
    *) echo "Destino inválido: $target" >&2; exit 1 ;;
  esac
fi

mkdir -p -- "$target"
cp -R -- "$source_dir/." "$target/"
printf 'seo-auditor instalada em %s\n' "$target"
printf 'Abra uma nova tarefa ou reinicie o Codex se a skill não aparecer.\n'
