const fs = require('fs');
const s = fs.readFileSync('./input.txt').toString() as string;

function parseInput(str: string) {
    return str.split('\n').map(v => [...v.match(/^(.+) is ((between (.+) and (.+))|(at (\-?\d+),(\-?\d+))|(([\+\-]\d+),([\+\-]\d+) from (.+)))$/)]);
    
}

interface Entry {
    label: string;
    at?: [number, number];
    between?: [string, string];
    from?: [number, number, string];
}

const entries = new Map<string, Entry>();

function resolve(label: string): [number, number] {
    if (!entries.has(label)) {
        throw new Error("No label: " + label);
    }

    const entry = entries.get(label)!;

    if (entry.between) {
        const a = resolve(entry.between[0]);
        const b = resolve(entry.between[1]);
        
    }

    if (entry.from) {

        const ref = resolve(entry.from[2]);
        entry.at = [entry.from[0] + ref[0], entry.from[1] + ref[1]];
        delete entry.from;
    }
    
    return entry.at!;
}

function printMap() {
    console.log("MAP");
    entries.forEach((e, k) => console.log(k, e.at));
}

function printSet(set: Set<Entry>) {
    console.log("SET");
    set.forEach((e) => console.log(e));
}

function alg(list: string[][]) {

    const toResolve = new Set<Entry>();
    const entriesPerLabel = new Map<string, Entry[]>();
    list.forEach(line => {
        if (line[2].startsWith('between')) {
            const entry: Entry = { label: line[1], between: [line[4], line[5]] };
            toResolve.add(entry);
            entriesPerLabel.set(entry.label, (entriesPerLabel.get(entry.label) ?? []).concat([entry]));
        } else if (line[2].startsWith('at')) {
            const entry: Entry = { label: line[1], at: [parseInt(line[7]), parseInt(line[8])] };
            entries.set(line[1], entry)
            entriesPerLabel.set(entry.label, (entriesPerLabel.get(entry.label) ?? []).concat([entry]));
        } else if (line[2].includes('from')) { // from
            const entry: Entry = { label: line[1], from: [parseInt(line[10]), parseInt(line[11]), line[12]] };
            toResolve.add(entry);
            entriesPerLabel.set(entry.label, (entriesPerLabel.get(entry.label) ?? []).concat([entry]));
        } else {
            throw new Error("Not found: " + line.toString());
        }
    });
    
    const target = "X";
    while(!entries.has(target)) {
        // printMap();
        // printSet(toResolve);

        for (let e of toResolve) {
            if (e.between) {
                // correspondence between A, B-C
                const aResolved = entries.has(e.label);
                const bResolved = entries.has(e.between[0]);
                const cResolved = entries.has(e.between[1]);
                aResolved && console.log("map has", e.label, e);
                bResolved && console.log("map has", e.between[0], e);
                cResolved && console.log("map has", e.between[1], e);

                if (bResolved && cResolved && !aResolved) {
                    const [b, c] = [entries.get(e.between[0])!.at!, entries.get(e.between[1])!.at!];
                    e.at = [(c[0] + b[0])/2, (c[1] + b[1])/2];
                    entries.set(e.label, e);
                    toResolve.delete(e);
                }

                if (aResolved && bResolved && !cResolved) {
                    const [a, b] = [entries.get(e.label)!.at!, entries.get(e.between[0])!.at!];
                    const cEntry: Entry = { label: e.between[1] };
                    cEntry.at = [2*a[0] - b[0], 2*a[1] - b[1]];
                    entries.set(cEntry.label, cEntry);
                    toResolve.delete(e);
                }

                if (aResolved && cResolved && !bResolved) {
                    const [a, c] = [entries.get(e.label)!.at!, entries.get(e.between[1])!.at!];
                    const bEntry: Entry = { label: e.between[0] };
                    bEntry.at = [2*a[0] - c[0], 2*a[1] - c[1]];
                    entries.set(bEntry.label, bEntry);
                    toResolve.delete(e);
                }
            }

            if (e.from) {
                if (entries.has(e.from[2])) {
                    const ref = entries.get(e.from[2])!.at!;
                    e.at = [e.from[0] + ref[0], e.from[1] + ref[1]];
                    entries.set(e.label, e);
                    toResolve.delete(e);
                    console.log("(from) map has", e.from[2], e);
                } else if (entries.has(e.label)) {
                    const ref = entries.get(e.label)!.at!;
                    const entry: Entry = { label: e.from[2] };
                    entry.at = [ref[0] - e.from[0], ref[1] - e.from[1]];
                    toResolve.delete(e);
                    console.log("(from) map has", e.label, e);
                }
            }

            for (const sube of entriesPerLabel.get(e.label)!) {
                if (e.between && sube.between && e !== sube) {
                    if (sube.between.includes(e.between[0])) {
                        const ix = sube.between.indexOf(e.between[0]);
                        const otherIx = (ix + 1) % 2;
                        if (entries.has(e.between[1]) && !entries.has(sube.between[otherIx])) {
                            entries.set(sube.between[otherIx], { ...entries.get(e.between[1])!, label: sube.between[otherIx] });
                        }

                        if (!entries.has(e.between[1]) && entries.has(sube.between[otherIx])) {
                            entries.set(e.between[1], { ...entries.get(sube.between[otherIx])!, label: e.between[1] });
                        }
                        
                    }

                    if (sube.between.includes(e.between[1])) {
                        const ix = sube.between.indexOf(e.between[1]);
                        const otherIx = (ix + 1) % 2;
                        if (entries.has(e.between[0]) && !entries.has(sube.between[otherIx])) {
                            entries.set(sube.between[otherIx], { ...entries.get(e.between[0])!, label: sube.between[otherIx] });
                        }

                        if (!entries.has(e.between[0]) && entries.has(sube.between[otherIx])) {
                            entries.set(e.between[0], { ...entries.get(sube.between[otherIx])!, label: e.between[0] });
                        }
                        
                    }
                }
            }
        }
    }

    return entries.get(target);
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