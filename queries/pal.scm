; PAL queries for TypeScript and JavaScript: where each fact is in the tree-sitter-typescript syntax tree.

; Functions, classes, interfaces, types and enums. An exported one's range includes `export`.
(function_declaration name: (identifier) @name) @definition.function
(generator_function_declaration name: (identifier) @name) @definition.function
(class_declaration name: (_) @name) @definition.class
(abstract_class_declaration name: (_) @name) @definition.class
(interface_declaration name: (_) @name) @definition.interface
(type_alias_declaration name: (_) @name value: (_) @value) @definition.type
(enum_declaration name: (_) @name) @definition.enum
(export_statement declaration: [
  (function_declaration name: (identifier) @name)
  (generator_function_declaration name: (identifier) @name)
  (class_declaration name: (_) @name)
  (abstract_class_declaration name: (_) @name)
  (interface_declaration name: (_) @name)
  (type_alias_declaration name: (_) @name)
  (enum_declaration name: (_) @name)
  (lexical_declaration . (variable_declarator name: (identifier) @name) .)
  (lexical_declaration . (variable_declarator name: (identifier) @name) . (comment) .)
  (variable_declaration . (variable_declarator name: (identifier) @name) .)
  (variable_declaration . (variable_declarator name: (identifier) @name) . (comment) .)
]) @definition
(export_statement declaration: [
  (function_declaration name: (identifier) @name @public)
  (generator_function_declaration name: (identifier) @name @public)
  (class_declaration name: (_) @name @public)
  (abstract_class_declaration name: (_) @name @public)
  (interface_declaration name: (_) @name @public)
  (type_alias_declaration name: (_) @name @public)
  (enum_declaration name: (_) @name @public)
  (lexical_declaration (variable_declarator name: (identifier) @name @public))
  (variable_declaration (variable_declarator name: (identifier) @name @public))
])

; Module-level variables, and functions and classes bound to a name anywhere. A lone declarator's range is its statement.
(program [(lexical_declaration (variable_declarator name: (identifier) @name value: (_)? @value) @definition.variable)
          (variable_declaration (variable_declarator name: (identifier) @name value: (_)? @value) @definition.variable)])
(export_statement declaration: [(lexical_declaration (variable_declarator name: (identifier) @name value: (_)? @value) @definition.variable)
                                (variable_declaration (variable_declarator name: (identifier) @name value: (_)? @value) @definition.variable)])
([(lexical_declaration . (variable_declarator name: (identifier) @name) .)
  (lexical_declaration . (variable_declarator name: (identifier) @name) . (comment) .)
  (variable_declaration . (variable_declarator name: (identifier) @name) .)
  (variable_declaration . (variable_declarator name: (identifier) @name) . (comment) .)] @definition)
(variable_declarator name: (identifier) @name value: [(arrow_function) (function_expression) (generator_function)]) @definition.function
(variable_declarator name: (identifier) @name value: (class) @definition.class)

; Class members: public unless `private`, `protected` or `#name`. Decorators before a member are in its range.
(method_definition name: (_) @name @public) @definition.method
(abstract_method_signature name: (_) @name @public) @definition.method
(public_field_definition name: (_) @name @public value: (_)? @value) @definition.field
(public_field_definition name: (_) @name value: [(arrow_function) (function_expression)]) @definition.method
([(method_definition (accessibility_modifier) @_access name: (_) @name @private)
  (abstract_method_signature (accessibility_modifier) @_access name: (_) @name @private)
  (public_field_definition (accessibility_modifier) @_access name: (_) @name @private)]
 (#not-eq? @_access "public"))
([(method_definition name: (private_property_identifier) @name @private)
  (public_field_definition name: (private_property_identifier) @name @private)])

; Interface and enum members are public.
(interface_body (property_signature name: (_) @name @public) @definition.field)
(interface_body (method_signature name: (_) @name @public) @definition.method)
(enum_body (property_identifier) @name @public @definition.enum_member)
(enum_body (enum_assignment name: (_) @name @public value: (_)? @value) @definition.enum_member)

; Bases.
([(class_declaration name: (_) @name (class_heritage (extends_clause value: (_) @base)))
  (abstract_class_declaration name: (_) @name (class_heritage (extends_clause value: (_) @base)))
  (class_declaration name: (_) @name (class_heritage (implements_clause (_) @base)))
  (abstract_class_declaration name: (_) @name (class_heritage (implements_clause (_) @base)))])
(variable_declarator name: (identifier) @name value: (class (class_heritage (extends_clause value: (_) @base))))
(variable_declarator name: (identifier) @name value: (class (class_heritage (implements_clause (_) @base))))
(interface_declaration name: (_) @name (extends_type_clause (_) @base))

; `async`.
([(function_declaration "async" @async name: (identifier) @name)
  (method_definition "async" @async name: (_) @name)
  (variable_declarator name: (identifier) @name value: [(arrow_function "async" @async) (function_expression "async" @async)])
  (public_field_definition name: (_) @name value: [(arrow_function "async" @async) (function_expression "async" @async)])])

; Parameters, one per match: `this` is not one; a destructured one is named by its pattern.
(_ name: (_) @name parameters: (formal_parameters [
  (required_parameter pattern: [(identifier) (object_pattern) (array_pattern)] @param.name type: (type_annotation (_) @param.type)? value: (_)? @param.default)
  (optional_parameter pattern: [(identifier) (object_pattern) (array_pattern)] @param.name type: (type_annotation (_) @param.type)? value: (_)? @param.default)
  (required_parameter pattern: (rest_pattern (_) @param.name) @param.rest type: (type_annotation (_) @param.type)?)]))
([(variable_declarator name: (identifier) @name value: (_ parameters: (formal_parameters [
    (required_parameter pattern: [(identifier) (object_pattern) (array_pattern)] @param.name type: (type_annotation (_) @param.type)? value: (_)? @param.default)
    (optional_parameter pattern: [(identifier) (object_pattern) (array_pattern)] @param.name type: (type_annotation (_) @param.type)? value: (_)? @param.default)
    (required_parameter pattern: (rest_pattern (_) @param.name) @param.rest type: (type_annotation (_) @param.type)?)])))
  (public_field_definition name: (_) @name value: (_ parameters: (formal_parameters [
    (required_parameter pattern: [(identifier) (object_pattern) (array_pattern)] @param.name type: (type_annotation (_) @param.type)? value: (_)? @param.default)
    (optional_parameter pattern: [(identifier) (object_pattern) (array_pattern)] @param.name type: (type_annotation (_) @param.type)? value: (_)? @param.default)
    (required_parameter pattern: (rest_pattern (_) @param.name) @param.rest type: (type_annotation (_) @param.type)?)])))])
(variable_declarator name: (identifier) @name value: (arrow_function parameter: (identifier) @param.name))
(public_field_definition name: (_) @name value: (arrow_function parameter: (identifier) @param.name))

; Return types, and returned values: a value belongs to the innermost function around it (the layout's `functions`).
(_ name: (_) @name return_type: (type_annotation (_) @return.type))
; Type parameters a function declares (api<T>): a return type naming one is no type PAL resolves.
(_ name: (_) @name type_parameters: (type_parameters (type_parameter name: (type_identifier) @type.parameter)))
([(variable_declarator name: (identifier) @name value: [(arrow_function return_type: (type_annotation (_) @return.type)) (function_expression return_type: (type_annotation (_) @return.type))])
  (public_field_definition name: (_) @name value: [(arrow_function return_type: (type_annotation (_) @return.type)) (function_expression return_type: (type_annotation (_) @return.type))])])
(return_statement [(expression) (sequence_expression)]) @return.value
; A routine returned by its name (`return check;`): core keeps it when a routine of that name is defined directly inside.
(return_statement (identifier) @return.routine)
(arrow_function body: (expression) @return.value)

; Names where code reads them: not a property (`user.email`, `{ email: … }`); a shorthand `{ email }` reads `email`.
[(primary_expression/identifier) (shorthand_property_identifier)] @reference.name

; Imports.
(import_statement (import_clause (identifier) @import.default) source: (string (string_fragment) @import.module)) @import
(import_statement (import_clause (namespace_import (identifier) @import.local)) source: (string (string_fragment) @import.module)) @import
(import_statement (import_clause (named_imports (import_specifier name: (_) @import.name alias: (_)? @import.local))) source: (string (string_fragment) @import.module)) @import
; A re-export imports what it names: `export { Relay } from "./relay"`, `export * from "./types"`.
(export_statement (export_clause (export_specifier name: (_) @import.name alias: (_)? @import.local)) source: (string (string_fragment) @import.module)) @import
(export_statement "*" @import.wildcard source: (string (string_fragment) @import.module)) @import

; Reference sites: dotted names rooted at an identifier or `this`; a non-null `!` is read away.
(call_expression function: [(identifier) (member_expression object: [(identifier) (this) (member_expression) (non_null_expression)] property: [(property_identifier) (private_property_identifier)])] @reference.call arguments: (arguments))
(call_expression function: [(identifier) (member_expression object: [(identifier) (this) (member_expression) (non_null_expression)] property: [(property_identifier) (private_property_identifier)])] @reference.call arguments: (arguments (_) @reference.argument))
(call_expression function: [(identifier) (member_expression object: [(identifier) (this) (member_expression) (non_null_expression)] property: [(property_identifier) (private_property_identifier)])] @reference.call arguments: (template_string) @reference.argument)
(new_expression constructor: [(identifier) (member_expression object: [(identifier) (this) (member_expression) (non_null_expression)] property: [(property_identifier) (private_property_identifier)])] @reference.call)
(new_expression constructor: [(identifier) (member_expression object: [(identifier) (this) (member_expression) (non_null_expression)] property: [(property_identifier) (private_property_identifier)])] @reference.call arguments: (arguments (_) @reference.argument))
(member_expression object: [(identifier) (this) (member_expression) (non_null_expression)] property: [(property_identifier) (private_property_identifier)]) @reference.access
; A method called on what a call returns (`make(config).run()`): `run` on that call's result (`@reference.result`), which
; is a site of its own.
(call_expression function: (member_expression object: (call_expression function: (identifier) @reference.receiver) @reference.result property: [(property_identifier) (private_property_identifier)] @reference.call) arguments: (arguments))
(call_expression function: (member_expression object: (call_expression function: (identifier) @reference.receiver) @reference.result property: [(property_identifier) (private_property_identifier)] @reference.call) arguments: (arguments (_) @reference.argument))
; The same on what a method or a module's function returns: `this.buildClient().post("/x")` calls `post` on what
; `this.buildClient` returns.
(call_expression function: (member_expression object: (call_expression function: (member_expression object: [(identifier) (this)] property: (property_identifier)) @reference.receiver) @reference.result property: [(property_identifier) (private_property_identifier)] @reference.call) arguments: (arguments))
(call_expression function: (member_expression object: (call_expression function: (member_expression object: [(identifier) (this)] property: (property_identifier)) @reference.receiver) @reference.result property: [(property_identifier) (private_property_identifier)] @reference.call) arguments: (arguments (_) @reference.argument))
; A function passed by name (`items.map(normalize)`, `addEventListener("x", onClick)`): a use of it.
(arguments (identifier) @reference.access)
; Names in type annotations (`event: Event`, `Array<Channel>`, `Status | null`): a use, kept apart from reference sites.
(type_annotation [(type_identifier) (nested_type_identifier)] @reference.type)
(generic_type name: [(type_identifier) (nested_type_identifier)] @reference.type)
(type_arguments [(type_identifier) (nested_type_identifier)] @reference.type)
(union_type [(type_identifier) (nested_type_identifier)] @reference.type)
(intersection_type [(type_identifier) (nested_type_identifier)] @reference.type)
(array_type [(type_identifier) (nested_type_identifier)] @reference.type)

; vitest and jest: `it`, `test` and `describe`, with modifiers such as `.only` and `.each(table)`.
([(expression_statement (call_expression function: (identifier) @_root arguments: (arguments . (_)? @test.title)))
  (call_expression function: (identifier) @_root arguments: (arguments . (_)? @test.title))] @test.unit
 (#any-of? @_root "it" "test"))
([(expression_statement (call_expression function: [(member_expression object: (identifier) @_root property: (property_identifier) @_modifier) (call_expression function: (member_expression object: (identifier) @_root property: (property_identifier) @_modifier))] arguments: (arguments . (_)? @test.title)))
  (call_expression function: [(member_expression object: (identifier) @_root property: (property_identifier) @_modifier) (call_expression function: (member_expression object: (identifier) @_root property: (property_identifier) @_modifier))] arguments: (arguments . (_)? @test.title))] @test.unit
 (#any-of? @_root "it" "test")
 (#any-of? @_modifier "only" "skip" "concurrent" "todo" "fails" "each"))
([(expression_statement (call_expression function: (identifier) @_root arguments: (arguments . (_)? @test.title)))
  (call_expression function: (identifier) @_root arguments: (arguments . (_)? @test.title))] @test.group
 (#eq? @_root "describe"))
([(expression_statement (call_expression function: [(member_expression object: (identifier) @_root property: (property_identifier) @_modifier) (call_expression function: (member_expression object: (identifier) @_root property: (property_identifier) @_modifier))] arguments: (arguments . (_)? @test.title)))
  (call_expression function: [(member_expression object: (identifier) @_root property: (property_identifier) @_modifier) (call_expression function: (member_expression object: (identifier) @_root property: (property_identifier) @_modifier))] arguments: (arguments . (_)? @test.title))] @test.group
 (#eq? @_root "describe")
 (#any-of? @_modifier "only" "skip" "concurrent" "todo" "fails" "each"))
; A name bound to a construction (`const relay = new Relay(env)`): a call through it is that class's method.
(variable_declarator name: (identifier) @local.name value: (new_expression constructor: [(identifier) (member_expression)] @local.class))
; A name bound to a call (`const client = makeClient()`): what the callee's written return type names.
(variable_declarator name: (identifier) @local.name value: (call_expression function: [(identifier) (member_expression)] @local.type))
; A name bound to an awaited call (`const user = await load(id)`): what the callee's written return type gives.
(variable_declarator name: (identifier) @local.name value: (await_expression (call_expression function: [(identifier) (member_expression)] @local.awaited)))
; A name bound to a literal (`const names = []`): the language's own type, by the plugin's `literalTypes`.
(variable_declarator name: (identifier) @local.name value: (_) @local.literal)
; Any other binding (`const manager = result.manager`): bound there, to a value PAL may not type.
(variable_declarator name: (identifier) @local.name value: (_) @local.value)
; Either-or values (`c ? a : new Manager()`, `a || new Manager()`, `a ?? new Manager()`): each branch is one value the
; name may hold.
(variable_declarator name: (identifier) @local.name value: (ternary_expression consequence: (_) @local.branch))
(variable_declarator name: (identifier) @local.name value: (ternary_expression alternative: (_) @local.branch))
(variable_declarator name: (identifier) @local.name value: (ternary_expression consequence: (new_expression constructor: [(identifier) (member_expression)] @local.class) @local.branch))
(variable_declarator name: (identifier) @local.name value: (ternary_expression alternative: (new_expression constructor: [(identifier) (member_expression)] @local.class) @local.branch))
(variable_declarator name: (identifier) @local.name value: (ternary_expression consequence: (call_expression function: [(identifier) (member_expression)] @local.type) @local.branch))
(variable_declarator name: (identifier) @local.name value: (ternary_expression alternative: (call_expression function: [(identifier) (member_expression)] @local.type) @local.branch))
((variable_declarator name: (identifier) @local.name value: (binary_expression left: (_) @local.branch operator: _ @_op)) (#any-of? @_op "||" "??"))
((variable_declarator name: (identifier) @local.name value: (binary_expression operator: _ @_op right: (_) @local.branch)) (#any-of? @_op "||" "??"))
((variable_declarator name: (identifier) @local.name value: (binary_expression left: (new_expression constructor: [(identifier) (member_expression)] @local.class) @local.branch operator: _ @_op)) (#any-of? @_op "||" "??"))
((variable_declarator name: (identifier) @local.name value: (binary_expression operator: _ @_op right: (new_expression constructor: [(identifier) (member_expression)] @local.class) @local.branch)) (#any-of? @_op "||" "??"))
; A name written with a type (`const user: User | undefined = find()`): the type as written, for `typeNames`.
(variable_declarator name: (identifier) @local.name type: (type_annotation (_) @local.annotation))
; An attribute of the receiver bound in a method (`this.client = new Client()`, `this.names = []`).
(assignment_expression left: (member_expression object: (this) property: (property_identifier)) @local.name right: (new_expression constructor: [(identifier) (member_expression)] @local.class))
(assignment_expression left: (member_expression object: (this) property: (property_identifier)) @local.name right: (_) @local.literal)
; A name bound to a literal (`const target = `/login?${query}``, `const ADMIN = "admin"`): core keeps it when it
; is the name's one binding in its function, or at module level.
(variable_declarator name: (identifier) @local.name value: [(string) (template_string) (number) (true) (false)] @local.text)
; Every other way a name is bound (a declaration with no value, a destructuring, an assignment, `+=`, `++`, a loop's
; variable, a caught error), so a name bound twice holds no single literal.
(variable_declarator name: (identifier) @local.bound)
(variable_declarator name: (array_pattern (identifier) @local.bound))
(variable_declarator name: (object_pattern (shorthand_property_identifier_pattern) @local.bound))
(assignment_expression left: (identifier) @local.bound)
(augmented_assignment_expression left: (identifier) @local.bound)
(update_expression argument: (identifier) @local.bound)
(for_in_statement left: (identifier) @local.bound)
(catch_clause parameter: (identifier) @local.bound)
; A condition and what it encloses (`if`, `while`), and the else branch as the code that runs when it does not hold.
; Core prints them as written around a site; it never evaluates them.
(if_statement consequence: (_) @condition.body) @condition
(if_statement consequence: (_) @condition.body alternative: (else_clause (_) @condition.else)) @condition
(while_statement body: (_) @condition.body) @condition
; A value a routine returns (`return user.admin || isDev(user);`): a condition when its operators give it a shape.
(return_statement (_) @condition.return)
; A write to an attribute path (`request.state.userRole = "editor"`, `count.total += 1`): core matches a use of the same
; dotted name elsewhere (a template's condition) to it by name, never as certain.
(assignment_expression left: (member_expression) @write)
(augmented_assignment_expression left: (member_expression) @write)
; Where the code throws: the lines a rule is often carried on.
(throw_statement) @raise
