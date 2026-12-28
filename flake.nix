{
  description = "Tsukurimichi development shell";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";

  outputs =
    { nixpkgs, ... }:
    let
      systems = [
        "aarch64-darwin"
        "x86_64-darwin"
        "aarch64-linux"
        "x86_64-linux"
      ];
      forAllSystems = nixpkgs.lib.genAttrs systems;
    in
    {
      packages = forAllSystems (
        system:
        let
          pkgs = nixpkgs.legacyPackages.${system};
        in
        {
          suiko = pkgs.callPackage ./nix/suiko.nix { };
        }
      );

      devShells = forAllSystems (
        system:
        let
          pkgs = nixpkgs.legacyPackages.${system};
          suiko = pkgs.callPackage ./nix/suiko.nix { };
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
              suiko
            ];
            shellHook = "${import ./nix/git-hooks.nix { inherit pkgs; }}";
          };
        }
      );
    };
}
