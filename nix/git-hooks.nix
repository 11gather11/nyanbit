{ pkgs }:
let
  hookConfig = pkgs.writeText "pre-commit-config.yaml" (
    builtins.toJSON {
      repos = [
        {
          repo = "local";
          hooks = [
            {
              id = "vp-staged";
              name = "vp staged";
              # 開発環境に入っていない作業場所でも、その場所の node_modules の vp で動く
              entry = toString (
                pkgs.writeShellScript "vp-staged" ''
                  export PATH="$PWD/node_modules/.bin:${
                    pkgs.lib.makeBinPath [
                      pkgs.nodejs_24
                      pkgs.pnpm_12
                    ]
                  }:$PATH"
                  # フックはすべての作業場所で共有するので、この設定がまだ無いブランチのコミットは止めない
                  grep -q '^  staged:' vite.config.ts || exit 0
                  # 型を使う検査は、git に入れない生成物を読む
                  if [ ! -f apps/learn/src/.tanstack/routeTree.gen.ts ] || [ ! -f apps/learn/.cloudflare/types/index.d.ts ]; then
                    pnpm build && pnpm --filter @tsukurimichi/learn types || exit 1
                  fi
                  exec vp staged
                ''
              );
              language = "system";
              always_run = true;
              pass_filenames = false;
            }
          ];
        }
      ];
    }
  );
  git = pkgs.lib.getExe pkgs.gitMinimal;
  prek = pkgs.lib.getExe pkgs.prek;
in
# フックと設定を共通の git のフォルダに置き、すべての作業場所（git worktree）で共有する。
# 設定は Nix の store へのリンクなので、GC で消えないように根にする。
# --git-dir が無いと prek は git の設定にフックを登録し、それを知らない古い git では検査が黙って抜ける。
# prek は同時に入れると待たずに失敗するので、最新なら入れ直さず、入れるときは順番を待つ
pkgs.writeShellScript "install-git-hooks" ''
  set -e
  common_dir="$(${git} rev-parse --path-format=absolute --git-common-dir 2>/dev/null)" || exit 0
  config="$common_dir/pre-commit-config.yaml"
  hook="$common_dir/hooks/pre-commit"

  is_current() {
    [ "$(readlink "$config")" = ${hookConfig} ] &&
      [ "$(${git} config --local --get core.hooksPath)" = "$common_dir/hooks" ] &&
      [ -x "$hook" ] && grep -qF ${prek} "$hook" && grep -qF -- "$config" "$hook"
  }

  is_current && exit
  exec 9>"$common_dir/install-git-hooks.lock"
  ${pkgs.lib.getExe pkgs.flock} 9
  is_current && exit

  nix-store --add-root "$config" --indirect --realise ${hookConfig} >/dev/null
  ${git} config --local core.hooksPath "$common_dir/hooks"
  ${prek} install -f -c "$config" -t pre-commit --git-dir "$common_dir" >/dev/null
''
