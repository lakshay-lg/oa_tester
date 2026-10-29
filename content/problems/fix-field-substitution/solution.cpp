vector<string> substituteFixMessage(int fixTag,
                                    const map<string, string>& mappings,
                                    const vector<string>& FIXMessages) {
    const string target = to_string(fixTag);
    vector<string> out;
    out.reserve(FIXMessages.size());

    for (const string& msg : FIXMessages) {
        // 1. Split on '|'. Every field ends with '|', so no empty tail.
        vector<string> fields;
        size_t start = 0;
        while (start < msg.size()) {
            size_t bar = msg.find('|', start);
            if (bar == string::npos) bar = msg.size();
            fields.push_back(msg.substr(start, bar - start));
            start = bar + 1;
        }

        // 2. Substitute where tag matches exactly and value is mapped.
        bool changed = false;
        for (string& f : fields) {
            size_t eq = f.find('=');                 // first '=' only
            if (eq == string::npos) continue;
            if (eq != target.size() || f.compare(0, eq, target) != 0) continue;
            auto it = mappings.find(f.substr(eq + 1));
            if (it != mappings.end()) {
                f = target + "=" + it->second;
                changed = true;
            }
        }

        // 3. Untouched messages are printed exactly as received.
        if (!changed) { out.push_back(msg); continue; }

        // 4. Body = fields between tag 9 and tag 10, each with its '|'.
        string body;
        for (size_t k = 2; k + 1 < fields.size(); k++) {
            body += fields[k];
            body += '|';
        }

        // 5. Rebuild: 8, new 9, body, then checksum over all of that.
        string res = fields[0] + "|9=" + to_string(body.size()) + "|" + body;
        int sum = 0;
        for (unsigned char ch : res) sum += ch;

        char cs[8];
        snprintf(cs, sizeof cs, "%03d", sum % 256);
        res += "10=";
        res += cs;
        res += '|';
        out.push_back(res);
    }
    return out;
}
