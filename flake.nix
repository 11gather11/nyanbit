{
  description = "Nyanbit development shell";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";

  outputs =
    { nixpkgs, ... }:
    {
      devShells =
        nixpkgs.lib.genAttrs [ "aarch64-darwin" "x86_64-darwin" "aarch64-linux" "x86_64-linux" ]
          (
            system:
            let
              pkgs = nixpkgs.legacyPackages.${system};
            in
            {
              default = pkgs.mkShellNoCC {
                packages = [
                  pkgs.nodejs_24
                  pkgs.pnpm_12
                  pkgs.actionlint
                  pkgs.gitleaks
                  pkgs.jq
                  pkgs.typos
                ];
                shellHook = "${import ./nix/git-hooks.nix { inherit pkgs; }}";
              };
            }
          );
    };
}
