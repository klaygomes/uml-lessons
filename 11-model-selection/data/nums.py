import sys, random, json
sys.path.insert(0, '.')
from sim import *
draw = draw_factory(('randint', 'eta'))
S = draw(100, random.Random(3)); Te = draw(200, random.Random(1003)); V = draw(1000, random.Random(2024))
P = boost(S, 64)
rows = [dict(T=T, LS=risks(P[T-1], S), test=risks(P[T-1], Te), LV=risks(P[T-1], V), LD=true_risk(P[T-1])) for T in range(1, 65)]
for r in rows:
    if r['T'] in (1, 2, 4, 8, 9, 10, 11, 16, 23, 30, 32, 60, 64):
        print(r['T'], round(r['LS'],3), r['test'], r['LV'], round(r['LD'],4))
w = min(rows[:60], key=lambda r: r['test']); print('winner', w['T'], w['test'], round(w['LD'],4))
b = min(rows[:60], key=lambda r: r['LD']); print('best', b['T'], round(b['LD'],4))
for grid in ([1,30,60],[1,2,4,8,16,32,64],list(range(6,13))):
    p = min((rows[T-1] for T in grid), key=lambda r: r['LV']); print(grid, p['T'], round(p['LD'],4))
json.dump(rows, open('rows.json','w'))
