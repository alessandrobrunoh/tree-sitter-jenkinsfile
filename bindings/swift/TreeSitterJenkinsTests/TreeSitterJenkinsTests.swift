import XCTest
import SwiftTreeSitter
import TreeSitterJenkins

final class TreeSitterJenkinsTests: XCTestCase {
    func testCanLoadGrammar() throws {
        let parser = Parser()
        let language = Language(language: tree_sitter_jenkins())
        XCTAssertNoThrow(try parser.setLanguage(language),
                         "Error loading Jenkins grammar")
    }
}
