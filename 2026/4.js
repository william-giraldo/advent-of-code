const fs = require('fs');
const s = fs.readFileSync('./input.txt').toString();

function parseInput(str) {
    return [str.replaceAll('\r', '').replaceAll('\n', '')];
    // return str.split('\n').map(v => {
    //     return v;
    // });
}

function mod(v, n) {
    if (v < 0) return (n + (v % n)) % n;
    return v % n;
}

function valid(len, s) {
    const M = [];
    for (let i = 0; i < s.length; i += len) {
        const sub = s.substring(i, i + len);
        if (sub.length < len) {
            M.push(sub + s.substring(sub.length, len));
        } else {
            M.push(sub);
        }
    }

    for (let i = 0; i < len; i++) {
        const set = new Set();
        for (let j = 0; j < M.length; j++) {
            set.add(M[j][i]);
        }
        if (set.size > 1) {
            if (set.size == 2 && set.has('?')) continue;
            return false;
        }
    }

    return true;
}

function size(s) {
    for (let i = 1; i < s.length; i++) {
        if (valid(i, s)) {
            return i;
        }
    }
    return s.length;
}

function alg(list) {
    return list.reduce((acc, curr) => {
        console.log(curr, size(curr));
        return acc + size(curr);
    }, 0);
}

console.log(alg(parseInput(s)));