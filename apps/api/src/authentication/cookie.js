export function readCookie(request, name) {
    const header = request.headers.cookie;
    if (header === undefined)
        return { kind: 'missing' };
    const matches = [];
    for (const segment of header.split(';')) {
        const trimmed = segment.trim();
        const separator = trimmed.indexOf('=');
        if (separator < 1)
            continue;
        if (trimmed.slice(0, separator) === name)
            matches.push(trimmed.slice(separator + 1));
    }
    if (matches.length === 0)
        return { kind: 'missing' };
    const value = matches[0];
    if (matches.length !== 1 || value === undefined || value.length === 0) {
        return { kind: 'invalid' };
    }
    return { kind: 'present', value };
}
