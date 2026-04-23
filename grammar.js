module.exports = grammar({
  name: "jenkins",

  rules: {
    source_file: ($) => repeat($._statement),

    _statement: ($) =>
      choice($.pipeline_block, $.line_comment, $.block_comment),

    // Comments
    line_comment: ($) => token(seq("//", /.*/)),
    block_comment: ($) => token(seq("/*", /[^*]*\*+([^/*][^*]*\*+)*/, "/")),
    comment: ($) => choice($.line_comment, $.block_comment),

    // Pipeline - Top level
    pipeline_block: ($) => seq("pipeline", $.block),

    // Generic block { ... }
    block: ($) => seq("{", repeat($._block_content), "}"),

    _block_content: ($) =>
      choice(
        $.agent_section,
        $.parameters_section,
        $.environment_section,
        $.stages_section,
        $.post_section,
        $.when_section,
        $.options_section,
        $.triggers_section,
        $.tools_section,
        $.input_section,
        $.stage_declaration,
        $.steps_block,
        $.statement,
      ),

    // ==================== Pipeline Sections ====================

    // agent section
    agent_section: ($) => seq("agent", $._agent_spec),
    _agent_spec: ($) =>
      choice(
        "any",
        "none",
        $.label_agent,
        $.docker_agent,
        $.dockerfile_agent,
        $.block,
      ),

    label_agent: ($) =>
      seq(
        "{",
        "label",
        $.string,
        optional(seq("customWorkspace", $.string)),
        "}",
      ),

    docker_agent: ($) =>
      seq(
        "{",
        "docker",
        optional(seq("image", $.string)),
        optional(seq("args", $.string)),
        optional(seq("registryUrl", $.string)),
        optional(seq("registryCredentialsId", $.string)),
        "}",
      ),

    dockerfile_agent: ($) =>
      seq(
        "{",
        "dockerfile",
        optional(seq("filename", $.string)),
        optional(seq("dir", $.string)),
        optional(seq("additionalBuildArgs", $.string)),
        optional(seq("args", $.string)),
        "}",
      ),

    // parameters section
    parameters_section: ($) => seq("parameters", $.block),

    // environment section
    environment_section: ($) => seq("environment", $.block),

    // stages section
    stages_section: ($) => seq("stages", $.block),

    // stage declaration
    stage_declaration: ($) => seq("stage", "(", $.string, ")", $.block),

    // steps block
    steps_block: ($) => seq("steps", $.block),

    // post section
    post_section: ($) => seq("post", $.block),

    // when section
    when_section: ($) => seq("when", $.block),

    // options section
    options_section: ($) => seq("options", $.block),

    // triggers section
    triggers_section: ($) => seq("triggers", $.block),

    // tools section
    tools_section: ($) => seq("tools", $.block),

    // input section
    input_section: ($) =>
      seq(
        "input",
        optional(seq("(", repeat(seq($._input_arg, optional(","))), ")")),
      ),
    _input_arg: ($) =>
      choice(
        seq("message", ":", $.string),
        seq("id", ":", $.string),
        seq("ok", ":", $.string),
        seq("submitter", ":", $.string),
        seq("parameters", ":", $.list_literal),
      ),

    // ==================== Statements ====================

    statement: ($) =>
      choice(
        $.function_call,
        $.assignment,
        $.function_call_with_closure,
        $.parallel_section,
        $.matrix_section,
        $.script_block,
      ),

    // Function call with closure: withCredentials([...]) { ... }
    function_call_with_closure: ($) =>
      seq(
        $.identifier,
        "(",
        repeat(seq($._argument, optional(","))),
        ")",
        $.block,
      ),

    // Simple function call: sh "echo hello" or echo "hello"
    function_call: ($) =>
      prec.left(
        1,
        seq(
          $.identifier,
          optional(seq("(", repeat(seq($._argument, optional(","))), ")")),
          optional($.string),
        ),
      ),

    // Assignment: VAR = 'value'
    assignment: ($) => seq($.identifier, "=", $._expression),

    // parallel directive
    parallel_section: ($) => seq("parallel", $.block),

    // matrix directive
    matrix_section: ($) => seq("matrix", $.block),

    // script block for scripted pipeline
    script_block: ($) => seq("script", $.block),

    // ==================== Arguments ====================

    _argument: ($) =>
      choice($.named_argument, $._expression, $.function_call_with_closure),

    named_argument: ($) => seq($.identifier, ":", $._expression),

    // ==================== Expressions ====================

    _expression: ($) =>
      choice(
        $.string,
        $.interpolated_string,
        $.number,
        $.boolean,
        $.identifier,
        $.list_literal,
        $.map_literal,
        $.variable_reference,
        $.function_call,
      ),

    // ==================== Strings ====================

    string: ($) =>
      choice(
        $.triple_quoted_string,
        $.single_quoted_string,
        $.double_quoted_string,
      ),

    triple_quoted_string: ($) => token(seq('"""', /[^"]*/, '"""')),

    single_quoted_string: ($) => token(seq("'", repeat(/[^'\\]|\\.?/), "'")),

    double_quoted_string: ($) => token(seq('"', repeat(/[^"\\]|\\.?/), '"')),

    // String interpolation with ${...}
    interpolated_string: ($) =>
      seq('"', repeat(choice(/[^"$]+/, $.interpolation)), '"'),

    interpolation: ($) =>
      seq("${", prec.right(choice($.identifier, $.property_access)), "}"),

    property_access: ($) =>
      prec.right(seq($.identifier, repeat(seq(".", $.identifier)))),

    // Variable reference ${var}
    variable_reference: ($) => seq("${", $.identifier, "}"),

    // ==================== Literals ====================

    boolean: ($) => choice("true", "false"),

    number: ($) => /\d+(\.\d+)?/,

    // List literal: [item1, item2]
    list_literal: ($) =>
      seq("[", repeat(seq($._expression, optional(","))), "]"),

    // Map literal: [key: value]
    map_literal: ($) => seq("[", repeat(seq($.map_entry, optional(","))), "]"),

    map_entry: ($) => seq($.identifier, ":", $._expression),

    // ==================== Identifiers ====================

    identifier: ($) => /[a-zA-Z_][a-zA-Z0-9_]*/,
  },

  conflicts: ($) => [[$.list_literal, $.map_literal]],

  extras: ($) => [/\s/, $.line_comment, $.block_comment],
});
