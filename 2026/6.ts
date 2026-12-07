const fs = require('fs');
const s = fs.readFileSync('./input.txt').toString() as string;

function parseInput(str: string) {
    return str.split('\n').map(v => [...v.match(/^(\d+)-(\d+)((,\d+)*)?$/)]);
    // return str.split('\n').map(v => {
    //     return v;
    // });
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
function alg(list: string[][]) {
    const m: Map<string, string[]> = new Map();
    list.forEach(([_, left, right, trail]) => {
        m.set(left, (m.get(left) ?? []).concat([right]));
        m.set(right, (m.get(right) ?? []).concat([left]));
        if (trail) {
            trail.split(',').forEach(chunk => {
                if (!chunk) return;
                m.set(left, m.get(left)!.concat([chunk]));
                m.set(chunk, (m.get(chunk) ?? []).concat([left]));
            });
        }
    });
    const orderedNodes = [...m.keys()].sort((a, b) => m.get(a).length - m.get(b).length);
    // return [...m.keys()].sort((a, b) => parseInt(a) - parseInt(b));
    const cornerNodes = orderedNodes.slice(0, 4);
    const cornerDists = cornerNodes.map(c => mapDijsktra(m, c));
    // for (let node of orderedNodes) {
    //     if (cornerDists.every((distMap, i) => i == 0 || (distMap.get(node) === cornerDists[i - 1].get(node)))) {
    //         return node;
    //     }
    // }
    const [_, B, __, A] = [...cornerNodes].sort((a, b) => cornerDists[0].get(a)! - cornerDists[0].get(b)!);
    const [Adist, Bdist] = [cornerNodes.indexOf(A), cornerNodes.indexOf(B)].map(i => cornerDists[i]);
    const coords = new Map<string, number[]>();
    orderedNodes
        .forEach(n => {
            const [y, x] = getCoords( Adist.get(n)!, Bdist.get(n)!, Adist.get(B)! );
            coords.set(n, [x + 20, y + 26]);
        });

    return coords.get('2026');

}

function getCoords(da: number, db: number, n: number) {
    return [(da - db + n) / 2, (da + db - n) / 2];
}

function mapDijsktra(m: Map<string, string[]>, corner: string) {
    const dist = new Map<string, number>();
    dist.set(corner, 0);
    let next = [...m.keys()];
    while(next.length) {
        next.sort((a, b) => {
            if(dist.has(a) && !dist.has(b)) {
                return 1;
            }

            if(dist.has(b) && !dist.has(a)) {
                return -1;
            }

            return dist.get(b)! - dist.get(a)!;
        });
        const nextNode = next.pop();
        m.get(nextNode!)!.forEach(n => {
            dist.set(n, Math.min(dist.get(nextNode!)! + 1, dist.get(n) ?? Infinity));
        });
    }
    return dist;
} 
console.log(alg(parseInput(s))); 