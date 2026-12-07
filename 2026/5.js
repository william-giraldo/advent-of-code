const fs = require('fs');
const s = fs.readFileSync('./input.txt').toString();

function parseInput(str) {
    return str.split(' ').map(v => v.match(/\[(.*?)\]/)[1]);
    // return str.split('\n').map(v => {
    //     return v;
    // });
}

function oct(n) {
    const p = n.toString(8);
    return parseInt(p);
}

function replace(n, a, b) {
    const p = n.toString();
    return parseInt(p.replaceAll(a, b));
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

function evl(val, btn) {
    const iBtn = parseInt(btn);
    let toRet = -1;
    if (Number.isNaN(iBtn) || ['/', '->', '*'].some(o => btn.includes(o))) {
        if (btn == 'oct') {
            toRet = oct(val);
        } else if (btn == 'bksp') {
            toRet = Math.floor(val / 10);
        } else if (btn.startsWith('/')) {
            toRet = Math.floor(val / parseInt(btn.substring(1)));
        } else if (btn.startsWith('*')) {
            toRet = val * parseInt(btn.substring(1));
        } else if (btn.includes('->')) {
            const [left,right] = btn.split('->');
            toRet = replace(val, left, right);
        } else throw new Error("No operator for " + btn);
    }
    if (toRet < 0)
        toRet = val * 10 + iBtn;

    if (toRet > 9999) return val;
    return toRet;
}
const nums = new Set();
function crawl(n, list) {
    if (nums.has(n)) return;
    nums.add(n);
    for (let i =0;i<list.length;i++) {
        crawl(evl(n, list[i]), list);
    }
}
function alg(list) {
    // let m = new Map();
    // for (let i = 0; i<list.length; i++) {
    //     const iBtn = list[i];
    //     const iEval = evl(0, iBtn);
    //     m.set(iEval, `${iBtn}`);
    //     for (let j = 0; j<list.length; j++) {
    //         const jBtn = list[j];
    //         const iJeval = evl(iEval, jBtn);
    //         m.set(iJeval, `${iBtn} ${jBtn}`);
    //         for (let k = 0; k<list.length; k++) {
    //             const kBtn = list[k];
    //             const ijKEval = evl(iJeval, kBtn);
    //             m.set(ijKEval, `${iBtn} ${jBtn} ${kBtn}`);
    //             for (let w = 0; w < list.length; w++) {
    //                 const wBtn = list[w];
    //                 const ijkWEval = evl(ijKEval, wBtn);
    //                 m.set(ijkWEval, `${iBtn} ${jBtn} ${kBtn} ${wBtn}`);
    //             }
    //             // console.log(, list[i], list[j], list[k]);
    //         }
    //     }
    // }
    crawl(0, list);
    return [...nums].reduce((acc, curr) => acc + parseInt(curr), 0);
    return nums;
}

console.log(alg(parseInput(s)));