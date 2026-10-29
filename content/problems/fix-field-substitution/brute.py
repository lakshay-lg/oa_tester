def substituteFixMessage(fixTag, mappings, FIXMessages):
    # Character-by-character scan, independent of split/partition.
    target = str(fixTag)
    result = []
    for msg in FIXMessages:
        fields, cur = [], ""
        for ch in msg:
            if ch == "|":
                fields.append(cur)
                cur = ""
            else:
                cur += ch
        new_fields, changed = [], False
        for f in fields:
            i = 0
            while i < len(f) and f[i] != "=":
                i += 1
            tag, value = f[:i], f[i + 1:]
            if i < len(f) and tag == target and value in mappings:
                new_fields.append(tag + "=" + mappings[value])
                changed = True
            else:
                new_fields.append(f)
        if not changed:
            result.append(msg)
            continue
        body = ""
        for f in new_fields[2:len(new_fields) - 1]:
            body += f + "|"
        head = new_fields[0] + "|" + "9=" + str(len(body)) + "|"
        total = 0
        for ch in head + body:
            total += ord(ch)
        result.append(head + body + "10=" + str(total % 256).rjust(3, "0") + "|")
    return result
