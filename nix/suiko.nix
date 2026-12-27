{
  lib,
  stdenv,
  fetchurl,
  autoPatchelfHook,
}:

let
  version = "0.5.0";
  targets = {
    aarch64-darwin = {
      triple = "aarch64-apple-darwin";
      sha256 = "7ffda554d317924bce61c37c2712f0281762403fa2216a706dbc1b2047b0514e";
    };
    x86_64-darwin = {
      triple = "x86_64-apple-darwin";
      sha256 = "9ff4f22e1c99269082e86805c0024acc74cb74b7d961d47704581ba556d6e29d";
    };
    aarch64-linux = {
      triple = "aarch64-unknown-linux-gnu";
      sha256 = "bb16bcba60990b29a2eb4a62acef6e7a02d9b4e63a023d0fd207c51f87595808";
    };
    x86_64-linux = {
      triple = "x86_64-unknown-linux-gnu";
      sha256 = "029c8e54dad77186c347df08cf842477ac1a65273eafd1092eafb827ecce81ca";
    };
  };
  system = stdenv.hostPlatform.system;
  target = targets.${system} or (throw "suiko: unsupported system ${system}");
in
stdenv.mkDerivation {
  pname = "suiko";
  inherit version;

  src = fetchurl {
    url = "https://github.com/nwiizo/suiko/releases/download/v${version}/suiko-v${version}-${target.triple}.tar.gz";
    inherit (target) sha256;
  };

  nativeBuildInputs = lib.optionals stdenv.hostPlatform.isLinux [ autoPatchelfHook ];
  buildInputs = lib.optionals stdenv.hostPlatform.isLinux [ stdenv.cc.cc.lib ];

  dontBuild = true;

  installPhase = ''
    runHook preInstall
    install -Dm755 suiko "$out/bin/suiko"
    runHook postInstall
  '';

  meta = {
    description = "Deterministic diagnostics for natural and readable Japanese writing";
    homepage = "https://github.com/nwiizo/suiko";
    mainProgram = "suiko";
    platforms = builtins.attrNames targets;
  };
}
