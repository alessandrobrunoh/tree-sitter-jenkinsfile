// swift-tools-version:5.3

import Foundation
import PackageDescription

var sources = ["src/parser.c"]
if FileManager.default.fileExists(atPath: "src/scanner.c") {
    sources.append("src/scanner.c")
}

let package = Package(
    name: "TreeSitterJenkins",
    products: [
        .library(name: "TreeSitterJenkins", targets: ["TreeSitterJenkins"]),
    ],
    dependencies: [
        .package(name: "SwiftTreeSitter", url: "https://github.com/tree-sitter/swift-tree-sitter", from: "0.9.0"),
    ],
    targets: [
        .target(
            name: "TreeSitterJenkins",
            dependencies: [],
            path: ".",
            sources: sources,
            resources: [
                .copy("queries")
            ],
            publicHeadersPath: "bindings/swift",
            cSettings: [.headerSearchPath("src")]
        ),
        .testTarget(
            name: "TreeSitterJenkinsTests",
            dependencies: [
                "SwiftTreeSitter",
                "TreeSitterJenkins",
            ],
            path: "bindings/swift/TreeSitterJenkinsTests"
        )
    ],
    cLanguageStandard: .c11
)
