from typing import Dict, List


def substituteFixMessage(fixTag: int, mappings: Dict[str, str], FIXMessages: List[str]) -> List[str]:
    target = str(fixTag)
    out = []
    for msg in FIXMessages:
        fields = msg.split("|")[:-1]          # every field ends with '|'
        changed = False
        for k, f in enumerate(fields):
            tag, eq, value = f.partition("=")
            if eq and tag == target and value in mappings:
                fields[k] = target + "=" + mappings[value]
                changed = True
        if not changed:
            out.append(msg)
            continue
        body = "".join(f + "|" for f in fields[2:-1])
        res = fields[0] + "|9=" + str(len(body)) + "|" + body
        checksum = sum(res.encode("latin-1")) % 256
        out.append("%s10=%03d|" % (res, checksum))
    return out
