## What it is really asking

A careful parsing problem, not an algorithm problem. Split, swap matching values, then rebuild the two derived fields in the right order: length first (it is part of what the checksum covers), checksum last.

## Approach

1. Split the message on `|` into fields. Field 0 is tag 8, field 1 is tag 9, the last field is tag 10.
2. For each field, find the first `=`. If the text before it equals `to_string(fixTag)` and the text after it is a key in `mappings`, rewrite the field and mark the message as changed.
3. If nothing changed, push the original string and move on.
4. Otherwise build the body: every field from index 2 to the second-last, each followed by `|`. Its length is the new tag 9 value.
5. Assemble `"8=...|" + "9=" + len + "|" + body`, sum its bytes, take mod 256, format with `%03d`, and append `"10=" + checksum + "|"`.

## Complexity

Linear in the total input length `L`, plus a `log M` map lookup per field.

## Pitfalls

- Match the tag exactly as a string. A field with tag `1310` must not match `131`, so do not use a prefix search like `find("131=")`.
- Split a field on its **first** `=` only. Values may themselves contain `=`.
- Unchanged messages go out verbatim, even if their original 9 or 10 looks wrong.
- The new 9 value can change its own digit count, but tag 9 is not part of the body, so this does not loop. It is part of the checksum, so compute 9 before 10.
- Zero-pad the checksum to 3 digits.
- At the original limits the input is hundreds of megabytes. Avoid copying strings needlessly.
