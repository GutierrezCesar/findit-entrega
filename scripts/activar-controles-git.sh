#!/bin/sh
set -eu

project_root=$(git rev-parse --show-toplevel)
cd "$project_root"

if git config --get core.hooksPath >/dev/null; then
    echo "Este clon usa core.hooksPath. Integra las comprobaciones de .githooks en tus hooks activos." >&2
    exit 1
fi

hooks_dir=$(git rev-parse --git-path hooks)
for hook in pre-commit pre-push; do
    destination="$hooks_dir/$hook"
    if [ -L "$destination" ] || { [ -e "$destination" ] && ! cmp -s ".githooks/$hook" "$destination"; }; then
        echo "Hay un hook propio en $destination. Revisa cómo combinarlo con .githooks/$hook." >&2
        exit 1
    fi
done

mkdir -p "$hooks_dir"
for hook in pre-commit pre-push; do
    cp ".githooks/$hook" "$hooks_dir/$hook"
    chmod +x "$hooks_dir/$hook"
done
echo "FindIt: controles de commit y push a main activos en este clon."
