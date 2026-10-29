A FIX message is a sequence of `tag=value` fields. Here every field, including the last, ends with the delimiter `|` (ASCII 124). A field's tag is the text before its **first** `=`; everything after that first `=` is the value. Ordinary tags may repeat. Three tags are special and appear once each:

| Tag | Name | Position | Value |
|---|---|---|---|
| 8 | BeginString | always first | version string, left untouched |
| 9 | BodyLength | always second | number of characters after the `\|` that ends tag 9, up to and including the `\|` just before `10=` |
| 10 | CheckSum | always last | sum of the ASCII codes of every character from the start up to and including the `\|` before `10=`, mod 256, always written with 3 digits (7 becomes `007`) |

For example, in `8=FIX.4.4|9=12|35=0|131=17|10=248|` the body measured by tag 9 is `35=0|131=17|` (12 characters), and the checksum covers `8=FIX.4.4|9=12|35=0|131=17|`: 1784 mod 256 = 248.

**Task:** for each message, replace every field whose tag exactly equals `fixTag` and whose value is a key in `mappings` with the mapped value. Then recompute tag 9, then tag 10, and output the result. If a message had no substitutions, output it exactly as received.

Return the transformed messages in input order.

## Constraints

- `1 ≤ N ≤ 2·10⁵` messages, `1 ≤ M ≤ 10⁵` mappings
- Each message is at most 4096 characters.
- Tags are numeric strings. Values are printable ASCII with no `|`.
- Mapping keys are unique.
- `fixTag` is never 8, 9 or 10.
