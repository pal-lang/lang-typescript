; Survey's dynamicAccess queries for TypeScript and JavaScript (lang contract, optional): sites that reach a
; name no reference follows. @dynamic is the site, @dynamic.name a name it may reach, @dynamic.target the
; name of the definition it reaches.

; handlers["name"](...): the string names the member reached.
((subscript_expression index: (string (string_fragment) @dynamic.name)) @dynamic)

; A decorator may register the method it decorates (@on("refund") onRefund() {}).
(class_body (decorator) @dynamic . (method_definition name: (property_identifier) @dynamic.target))
((method_definition decorator: (decorator) name: (property_identifier) @dynamic.target) @dynamic)

; The language calls a class's constructor by itself, on `new`.
((method_definition name: (property_identifier) @dynamic.target) @dynamic
 (#eq? @dynamic.target "constructor"))
