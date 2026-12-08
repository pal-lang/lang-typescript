; Survey's environmentReads queries for TypeScript and JavaScript (optional): reads of an environment variable by
; a literal name. @env is the site, @env.name the variable's name.

; process.env.NAME
((member_expression object: (member_expression object: (identifier) @_p property: (property_identifier) @_e) property: (property_identifier) @env.name) @env
 (#eq? @_p "process") (#eq? @_e "env"))

; process.env["NAME"]
((subscript_expression object: (member_expression object: (identifier) @_p property: (property_identifier) @_e) index: (string (string_fragment) @env.name)) @env
 (#eq? @_p "process") (#eq? @_e "env"))

; import.meta.env.NAME (Vite)
((member_expression object: (member_expression object: (meta_property) property: (property_identifier) @_e) property: (property_identifier) @env.name) @env
 (#eq? @_e "env"))
