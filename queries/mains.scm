; Program mains for TypeScript and JavaScript (lang contract, optional): the block run when the file is the program.
; @main is the block; @main.handler the function it calls, when it calls one.

; if (require.main === module) { main(); }
((if_statement
   condition: (parenthesized_expression (binary_expression
     left: (member_expression object: (identifier) @_require property: (property_identifier) @_main)
     right: (identifier) @_module))
   consequence: [
     (statement_block (expression_statement [(call_expression function: [(identifier) (member_expression)] @main.handler) (await_expression (call_expression function: [(identifier) (member_expression)] @main.handler))]))
     (expression_statement [(call_expression function: [(identifier) (member_expression)] @main.handler) (await_expression (call_expression function: [(identifier) (member_expression)] @main.handler))])
   ]) @main
 (#eq? @_require "require") (#eq? @_main "main") (#eq? @_module "module"))

((if_statement
   condition: (parenthesized_expression (binary_expression
     left: (member_expression object: (identifier) @_require property: (property_identifier) @_main)
     right: (identifier) @_module))) @main
 (#eq? @_require "require") (#eq? @_main "main") (#eq? @_module "module"))

; if (import.meta.main) { main(); }
((if_statement
   condition: (parenthesized_expression (member_expression object: (meta_property) property: (property_identifier) @_main))
   consequence: [
     (statement_block (expression_statement [(call_expression function: [(identifier) (member_expression)] @main.handler) (await_expression (call_expression function: [(identifier) (member_expression)] @main.handler))]))
     (expression_statement [(call_expression function: [(identifier) (member_expression)] @main.handler) (await_expression (call_expression function: [(identifier) (member_expression)] @main.handler))])
   ]) @main
 (#eq? @_main "main"))

((if_statement
   condition: (parenthesized_expression (member_expression object: (meta_property) property: (property_identifier) @_main))) @main
 (#eq? @_main "main"))
