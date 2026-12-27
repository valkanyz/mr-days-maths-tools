"""End-to-end checks with independent mathematical expectations.

Run from the repository root. The default target is a temporary loopback
server. SITE_URL can instead select the published catalogue. Local checks block external map assets and isolate each tool. Published
checks reuse the browser cache and clear saved state on each new tool page.
"""

import math
import os
import statistics
import sys
import traceback
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def start():
    ThreadingHTTPServer.request_queue_size = 128
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(Quiet, directory=str(Path("docs").absolute()))
    )
    Thread(target=server.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{server.server_port}/"


def browser(pw):
    return pw.chromium.launch(
        channel=os.getenv("BROWSER_CHANNEL") or None, headless=True
    )


def setup(b, w=1366):
    c = b.new_context(
        viewport={"width": w, "height": 840}, has_touch=w < 600, is_mobile=w < 600
    )
    c.set_default_timeout(4000)
    # Request interception disables the browser cache. Allow normal caching
    # when testing Pages to avoid downloading the same assets for each tool.
    if os.getenv("SITE_URL"):
        return c
    c.route(
        "https://**/*",
        lambda r: (
            r.continue_()
            if r.request.url.startswith(
                "https://valkanyz.github.io/mr-days-maths-tools/"
            )
            else r.abort()
        ),
    )
    return c


def links(p, base):
    p.goto(base, timeout=30000)
    return {
        a.rstrip("/").split("/")[-1].strip("#"): a
        for a in p.locator("a.card").evaluate_all("aa=>aa.map(a=>a.href)")
    }


def check(k, p):
    def body():
        return " ".join(p.locator("body").inner_text().split())

    def el(id):
        return p.locator("#" + id)

    def click(id):
        el(id).click()

    def read(id="results"):
        return " ".join(el(id).inner_text().split())

    def rows():
        return p.evaluate("exportRows")

    def near(x, y, tol=1e-7):
        assert math.isclose(float(x), y, abs_tol=tol), (x, y)

    def setval(**args):
        for a, v in args.items():
            p.evaluate(
                """([a,v])=>{const t=document.getElementById(a);if(typeof v==='boolean')t.checked=v;else t.value=v;
    t.dispatchEvent(new Event('input',{bubbles:true}));t.dispatchEvent(new Event('change',{bubbles:true}))}""",
                [a, v],
            )
        assert not read("error"), read("error")

    def challenge():
        el("uxMode").select_option("challenge")

    def mark(yes, no):
        for x, ok in [(no, False), (yes, True)]:
            el("uxAnswer").fill(str(x))
            el("uxAnswer").press("Enter")
            msg = read("uxFeedback")
            assert msg.startswith("Correct!" if ok else "Not quite."), (k, x, msg)

    if "/labs/" in p.url:
        assert p.evaluate("current") == k and not read("error"), (
            k,
            p.url,
            read("error"),
        )
    if k == "class-timer":
        el("mode").select_option("exam")
        el("show-mark-rates").check()
        el("free-marks").fill("45")
        assert (
            "15:00" in body()
            and "3" in p.locator("output[for=free-marks]").inner_text()
        ), body()
    elif k == "student-selector":
        el("names").fill("One\nTwo\nThree")
        el("names").blur()
        el("instant").check()
        el("remove").check()
        picks = []
        for i in range(3):
            click("spin")
            picks.append(read("result"))
        assert len(set(picks)) == 3 and all(
            any(n in v for v in picks) for n in ["One", "Two", "Three"]
        ), picks
    elif k == "fraction-lab":
        assert "0.75" in body() and "75%" in body() and el("uxReveal").is_hidden()
        p.locator("[data-mode=calculate]").first.click()
        click("uxReveal")
        assert "17" in read("answer") and "12" in read("answer"), read("answer")
    elif k == "percentages":
        challenge()
        for mode, y in [("part", 20), ("increase", 100), ("decrease", 60)]:
            setval(fMode=mode)
            mark(y, 25)
        setval(fAmount="12.50", fPercent=10)
        mark("11.25", "11.24")
    elif k == "ratios":
        assert [r[1] for r in rows()[1:]] == [20, 40, 60]
        setval(ra=3, rb=4, total=84)
        assert [r[1] for r in rows()[1:]] == [12, 36, 48]
        setval(mode="speed")
        assert "40 km/h" in read()
        setval(mode="value")
        assert "Best unit price B" in read()
    elif k == "numberline":
        for a, b in [(-2, -3), (0.5, 1.5), (0, 0), (2, -1)]:
            for op, y in [("add", a + b), ("subtract", a - b)]:
                setval(start=a, operand=b, numberOp=op)
                near(rows()[1][3], y)
        for op in ["less", "atmost", "greater", "atleast"]:
            setval(numberOp=op)
            near(rows()[1][3], 2)
    elif k == "decimals":
        challenge()
        el("fA").fill("2.3456")
        el("fRound").select_option("3")
        mark("2.346", "2.345")
        mark("1173/500", "2.347")
        for dp in range(13):
            setval(fA="0." + "3" * 12, fRound=dp)
            mark("0." + "3" * dp + "0", "0." + "3" * dp + "1")
        setval(fA="999999999999.123456789012")
        mark("999999999999.123456789012", "999999999999.123456789013")
        setval(fA="1", fRound=0)
        click("decimal-calculate")
        setval(fB="3", fOp="divide")
        mark("1/3", "0.333")
        mark("0.333333333333", "0.333333333334")
        setval(fOp="subtract")
        mark("-2", "2")
        click("decimal-compare")
        mark("2", "1")
        click("decimal-powers")
        setval(fPower=2, fPowerOp="divide")
        mark("1/100", "0.1")
    elif k == "powers":
        challenge()
        mark(16, 8)
        setval(fMode="power", fExp=0)
        mark(1, 0)
        setval(fMode="cube")
        mark(64, 12)
        setval(fMode="root", fRad=2)
        mark("1.414", "1.5")
    elif k == "finance":
        for kind, v in [
            ("compound", 1000 * 1.05**20),
            ("simple", 2000),
            ("saving", 1000 * 1.05**20 + 100 * (1.05**20 - 1) / 0.05),
            ("loan", 0),
        ]:
            setval(kind=kind)
            near(rows()[-1][1], v, 0.01)
        setval(kind="sequence")
        assert "Sum of terms 580" in read()
        setval(seq="geometric")
        near(rows()[5][1], 160)
    elif k == "functions":
        for kind, fn in [
            ("linear", lambda x: x),
            ("quadratic", lambda x: x * x),
            ("cubic", lambda x: x**3),
            ("exponential", lambda x: 2**x),
            ("sine", math.sin),
            ("cosine", math.cos),
            ("tangentFn", math.tan),
            ("reciprocal", lambda x: 1 / x),
            ("logarithm", math.log2),
        ]:
            setval(type=kind)
            for x, y in rows()[1:]:
                if kind == "reciprocal" and x == 0:
                    assert y == "Undefined"
                    continue
                if kind == "tangentFn" and abs(math.cos(x)) < 1e-7:
                    continue
                near(y, fn(x), 0.002)
        setval(type="quadratic", a=2, h=1, k=-3)
        for x, y in rows()[1:]:
            near(y, 2 * (x - 1) ** 2 - 3, 0.001)
        setval(type="reciprocal", integral=True, lo=0.001, hi=1)
        near(read().split("Signed integral ")[1].split()[0], math.log(1000), 0.00001)
        setval(lo=-1)
        assert "Undefined across an asymptote" in read()
        setval(type="exponential", b=1, fnInverse=True)
        assert "no inverse" in read("note") and "Inverse (dotted)" not in read("legend")
        setval(type="tangentFn", angleUnit="degrees", fnPoint=90)
        assert "Corresponding point" not in read()
    elif k == "equation-balance":
        p.get_by_text("Apply to both sides", exact=True).first.click()
        p.get_by_text("÷ Divide", exact=True).first.click()
        el("amount").fill("2")
        p.get_by_text("Apply to both sides", exact=True).first.click()
        p.get_by_text("Solved! x = 4", exact=True).first.wait_for()
        assert "2x = 8" in body()
    elif k == "patterns":
        challenge()
        mark(11, 14)
        for f, x, y in [
            ("x^2", "-3", 9),
            ("2x+3", "1/4", "7/2"),
            ("x*x+x", "4", 20),
            ("x-1", "1", 0),
            ("1/x", "4", "1/4"),
            ("sqrt(x)", "9", 3),
            ("sqrt(x)+x", "4", 6),
        ]:
            setval(machineFunction=f, machineInput=x)
            mark(y, 14)
        mark(6, "6.001")
        setval(machineFunction="sin(x)", machineAngleMode="degrees", machineInput="30")
        mark("1/2", 1)
        setval(fMode="pattern")
        mark(14, 11)
        setval(fMode="machine")
        mark("1/2", 14)
        setval(machineFunction="2x+3", machineInput="x")
        assert el("uxCheck").count() == 0
        setval(machineInput=4)
        challenge()
        mark(11, 14)
        el("machineFunction").fill("1/0")
        assert el("uxCheck").count() == 0
    elif k == "tiles":
        setval(tileMode="expand")
        for a, b in [(2, 3), (0, 3), (3, 4)]:
            setval(p=a, q=b)
            assert f"x coefficient {a + b} Constant {a * b}" in read(), read()
        setval(tileMode="square", p=3, corner=True)
        assert "Constant 9" in read(), read()
    elif k == "inequalities":
        setval(iop="multiply", amount=-2)
        click("iapply")
        assert "x < 4" in read() and ">" in read("formula"), (read(), read("formula"))
        click("iundo")
        setval(inequalityDimension="2d", testX=5, testY=1)
        assert "Yes" in read()
        setval(testY=2)
        assert "No" in read()
    elif k == "binomial":
        for n in [1, 4, 6, 8]:
            setval(binN=n)
            assert [r[1] for r in rows()[1:]] == [
                math.comb(n, j) for j in range(n + 1)
            ], rows()
        setval(binMode="numeric", binN=4, binA=1, binB=2)
        assert sum(float(r[-1]) for r in rows()[1:]) == 81, rows()
    elif k == "calculus":
        for expr, fn in [
            ("1/x", lambda x: 1 / x),
            ("x^2", lambda x: x * x),
            ("sin(x)", math.sin),
        ]:
            setval(ownFunction=expr, at=1)
            for h, left, right in rows()[1:4]:
                if h == 1 and expr == "1/x":
                    assert left == "Undefined"
                else:
                    near(left, (fn(1 - h) - fn(1)) / -h, 0.00001)
                near(right, (fn(1 + h) - fn(1)) / h, 0.00001)
    elif k == "integration":
        for method, v in [
            ("left", 1.75),
            ("right", 3.75),
            ("mid", 2.625),
            ("trap", 2.75),
        ]:
            setval(method=method)
            near(sum(float(r[-1]) for r in rows()[1:]), v, 0.00001)
        setval(stripWidth=0.6)
        near(sum(float(r[3]) for r in rows()[1:]), 2)
        setval(intFamily="cubic")
        assert "Integral (exact) -2" in read(), read()
        setval(intFamily="custom")
        for expr in ["1/(3x-1)", "1/(3x-1)^2", "tan(x)", "(3x-1)^(-1)"]:
            el("integrand").fill(expr)
            el("integrand").blur()
            assert "finite and continuous" in read("error"), (
                expr,
                read("error"),
                read(),
            )
        setval(integrand="1/(1+x^2)")
        near(read().split("reference) ")[1].split()[0], math.atan(2), 0.00001)
    elif k == "area":
        challenge()
        mark(36, 30)
        click("compositePerimeter")
        mark(30, 36)
        for shape, v in [
            ("rectangle", 40),
            ("triangle", 20),
            ("parallelogram", 40),
            ("trapezium", 30),
            ("circle", 64 * math.pi),
            ("composite", 32),
            ("free", 6),
        ]:
            setval(fShape=shape)
            near(rows()[1][1], v)
            mark(round(v, 3), 0)
    elif k == "angles":
        setval(angleMode="polygon")
        for n in [3, 4, 5, 6, 8, 10]:
            setval(sides=n)
            near(float(rows()[1][1].rstrip("°")), 180 - 360 / n, 0.01)
            near(float(rows()[1][2].rstrip("°")), 360 / n, 0.01)
    elif k == "measurement":
        for shape, area in [
            ("rectangle", 12),
            ("triangle", 6),
            ("circle", 16 * math.pi),
        ]:
            setval(shape2D=shape)
            near(rows()[2][2], area, 0.01)
            near(rows()[2][3], 2.25 * area, 0.01)
    elif k == "nets":
        assert "94 cm²" in read() and "60 cm³" in read()
        for unfold in [0, 0.5, 1]:
            setval(unfold=unfold)
            assert "94 cm²" in read() and "60 cm³" in read()
    elif k == "pythagoras":
        for a, b in [(3, 4), (5, 12), (6, 8), (1, 1)]:
            setval(legA=a, legB=b)
            near(rows()[1][2], math.hypot(a, b), 0.001)
            near(rows()[1][5], a * a + b * b, 0.001)
    elif k == "trigonometry":
        for ang in [0, 30, 45, 60, 90, 120, 180, 270, 330]:
            setval(circleAngle=ang)
            r = rows()[1]
            near(r[1], math.radians(ang))
            near(r[2], math.sin(r[1]))
            near(r[3], math.cos(r[1]))
        setval(mode="right")
        near(math.hypot(*[float(r[1]) for r in rows()[1:3]]), float(rows()[3][1]), 0.02)
    elif k == "transformations":
        challenge()
        assert "A′" not in read("viz")
        mark(1, -3)
        click("uxReveal")
        assert "A′" in read("viz")
        click("uxReveal")
        for mode, x, y in [
            ("reflectX", -3, 1),
            ("reflectY", 3, -1),
            ("reflectD", -1, -3),
            ("rotate", 1, -3),
            ("dilate", -6, -2),
        ]:
            setval(fTransform=mode)
            assert rows()[1][3:] == [x, y]
            mark(x, x + 1)
    elif k == "bearings":
        assert "11.17 km" in read() and "091.2°" in read()
        setval(journeyExample="closed")
        assert "Undefined at start" in read() and "28 km" in read()
    elif k == "timezones":
        for month, diff in [("06", 2), ("12", 3)]:
            setval(zoneDate="2026-" + month + "-15T09:00")
            assert "UTC+" + str(8 + diff) in read() and "UTC+8" in read(), read()
    elif k == "circles":
        for rule, v in [
            ("centre", 120),
            ("cyclic", 180),
            ("semicircle", 90),
            ("tangent", 90),
            ("segment", 60),
        ]:
            setval(ctTheorem=rule)
            assert rows()[-1][1] == str(v) + "°", rows()
    elif k == "capacity":
        assert "Receivers needed 5" in read()
        setval(vcAmount=1.1)
        assert "Receivers needed 6" in read(), read()
        setval(vcMode="dimensions")
        assert "Source capacity 1 L" in read()
    elif k == "journeys":

        def mins(t):
            h, m = map(int, t.split(" ")[0].split(":"))
            return h * 60 + m

        assert "08:01" in body() and "50 min" in body()
        for day in ["weekday", "friday", "saturday", "sunday"]:
            setval(mlDay=day)
            assert len(rows()) > 3
            for r in rows()[1:]:
                assert (mins(r[3]) - mins(r[2])) % 1440 == r[4], r
    elif k == "geometry-maker":
        count = el("objects").locator("option").count()
        el("tools").get_by_text("Right triangle", exact=True).click()
        assert el("objects").locator("option").count() == count + 1
        click("undo")
        assert el("objects").locator("option").count() == count
        click("redo")
        assert el("objects").locator("option").count() == count + 1
    elif k in ("dice-lab", "coin-lab"):
        for n in [1, 2, 4, 6] if k == "dice-lab" else [1, 2, 10, 100]:
            el("count").select_option(str(n))
            probs = p.evaluate("model.probabilities")
            for i, prob in enumerate(probs):
                if k == "dice-lab":
                    expected = (
                        sum(
                            (-1) ** j
                            * math.comb(n, j)
                            * math.comb(i - 6 * j - 1, n - 1)
                            for j in range((i - n) // 6 + 1)
                        )
                        / 6**n
                    )
                else:
                    expected = math.comb(n, i) / 2**n
                near(prob, expected, 1e-12)
            near(sum(probs), 1)
    elif k == "arrays":
        for a, b in [(6, 6), (4, 8), (12, 20)]:
            for event, pred in [
                ("equal", lambda i: i == 7),
                ("atleast", lambda i: i >= 7),
                ("atmost", lambda i: i <= 7),
                ("even", lambda i: i % 2 == 0),
                ("odd", lambda i: i % 2 == 1),
            ]:
                setval(facesA=a, facesB=b, condition=event, target=7)
                data = rows()[1:]
                assert len(data) == a * b
                assert all(
                    t == x + y and (yes == "Yes") == pred(x + y)
                    for x, y, t, yes in data
                )
                assert f"Selected pairs {sum(pred(r[2]) for r in data)} " in read()
    elif k == "venn":
        for event in ["A", "B", "and", "or", "not", "given"]:
            setval(event=event)
            _, a, b, t = rows()
            assert (
                a[1] + a[2] == a[3]
                and b[1] + b[2] == b[3]
                and t[3] == a[3] + b[3] == 40
            )
            value = dict(
                A=a[3],
                B=t[1],
                **{"and": a[1], "or": 40 - b[2], "not": b[3], "given": a[1]},
            )[event]
            assert (
                f"Selected {value} Reference group {t[1] if event == 'given' else 40}"
                in read()
            ), read()
    elif k == "tree-lab":
        assert "4 paths" in body()
        el("stages").select_option("4")
        assert "16 paths" in body()
        el("probabilities").check()
        assert "1/16" in body().replace(" ", ""), body()[-240:]
    elif k == "distributions":
        for n, prob in [(10, 0.5), (12, 0.2), (10, 0), (10, 1)]:
            setval(n=n, p=prob)
            mass = 0
            for i, y, flag in rows()[1:]:
                truth = math.comb(n, i) * prob**i * (1 - prob) ** (n - i)
                near(y, truth, 0.000001)
                assert (flag == "Yes") == (3 <= i <= 7)
                if 3 <= i <= 7:
                    mass += truth
            near(read().split()[2], mass, 0.000001)
        setval(dist="normal")
        near(read().split()[2], math.erf(1 / math.sqrt(2)), 0.000001)
    elif k == "plinko-lab":
        prob = p.evaluate("PlinkoMath.distribution(10,.5)")
        for i, v in enumerate(prob):
            near(v, math.comb(10, i) / 1024)
        assert "24.61%" in body() and "1.581" in body()
    elif k == "counting":
        for ordered, repeat, v in [
            (True, False, 60),
            (False, False, 10),
            (False, True, 35),
            (True, True, 125),
        ]:
            setval(ordered=ordered, repeat=repeat)
            assert f"Outcomes {v} " in read(), read()
            if len(rows()) - 1 < v:
                el("moreOutcomes").evaluate("e=>{if(!e.hidden)e.click()}")
            data = rows()[1:]
            assert len({r[0] for r in data}) == v, (v, len(data))
    elif k == "statistics":
        setval(data="1,2,3,4,5,6,7,100")
        assert "Mean 16 Median 4.5 IQR 4" in read(), read()
        for display in ["hist", "dots", "stem"]:
            setval(display=display)
            assert "Mean 16" in read(), read()
        setval(mode="two", data="1,3\n2,5\n3,7\n4,9")
        assert "Gradient 2" in read() and all(float(r[-1]) == 0 for r in rows()[1:]), (
            read()
        )
    elif k == "sampling":
        for pop, mu, sd in [("die", 3.5, math.sqrt(35 / 12)), ("coin", 0.5, 0.5)]:
            setval(population=pop, sampleN=30)
            near(read().split("Population μ ")[1].split()[0], mu)
            near(
                read().split("standard error ")[1].split()[0],
                sd / math.sqrt(30),
                0.0006,
            )
            click("sample100")
            vals = [float(r[1]) for r in rows()[1:]]
            assert len(vals) == 100
            near(
                read().split("Mean of sample means ")[1].split()[0],
                statistics.mean(vals),
                0.001,
            )
    elif k == "inference":
        for level in [".90", ".95", ".99"]:
            click("clearCI")
            setval(confidence=level)
            click("sample100")
            data = rows()[1:]
            assert len(data) == 100
            margin = statistics.NormalDist().inv_cdf((1 + float(level)) / 2) * 2
            for i, m, l, u, v in data:
                near(m - l, margin, 0.002)
                near(u - m, margin, 0.002)
                assert (l <= 50 <= u) == (v == "Yes")
            assert (
                "Intervals containing μ "
                + str(sum(l <= 50 <= u for i, m, l, u, v in data))
                in read()
            )
    elif k == "timeseries":
        setval(tsData=", ".join(map(str, [10, 20, 30, 40] * 4)))
        for i, r in enumerate(rows()[1:17]):
            near(r[3], (i % 4 + 1) * 0.4)
            near(r[4], 25)
            if 2 <= i < 14:
                near(r[2], 25)
    elif k == "matrices-lab":
        assert "1 × 2 + 2 × 1 = 4" in body()
        assert p.evaluate("MatrixMath.mul([[1,2],[3,4]],[[2,0],[1,3]])") == [
            [4, 6],
            [10, 12],
        ]
        assert p.evaluate("MatrixMath.det([[1,2],[3,4]])") == -2
    elif k == "vectors":
        setval(op="projection")
        near(rows()[3][1], -0.3)
        near(rows()[3][2], 0.9)
        setval(mode="matrix", m11=2, m12=1, m21=3, m22=1)
        assert "Determinant -1" in read() and "Reversed" in read(), read()
    elif k == "transitions":
        for n in [2, 3]:
            setval(states=n)
            matrix = [
                [float(x) for x in row.split(",")]
                for row in el("matrix").input_value().splitlines()
            ]
            v = rows()[1][1:]
            for r in rows()[2:]:
                v = [sum(a * b for a, b in zip(row, v)) for row in matrix]
                near(sum(r[1:]), 100, 0.001)
                for x, y in zip(r[1:], v):
                    near(x, y, 0.001)
    elif k == "complex":
        for op, v in [
            ("add", 3 + 2j),
            ("multiply", 1 + 3j),
            ("subtract", 1 + 0j),
            ("divide", 1.5 - 0.5j),
        ]:
            setval(operation=op)
            near(rows()[-1][2], abs(v), 0.001)
            near(
                str(rows()[-1][3]).rstrip("°").replace("−", "-"),
                math.degrees(math.atan2(v.imag, v.real)),
                0.01,
            )
    elif k == "vectors3":
        assert "Cross product -5, -1, 8" in read() and "Dot product 8" in read()
        setval(vectorMode="plane")
        assert "Intersection parameter 0.5" in read()
        setval(ax=3, ay=-1, az=0)
        assert "parallel" in (body()).lower(), read()
    elif k == "networks":
        setval(ntTeach=False)
        assert "13" in read(), read()
        setval(task="mst")
        assert "13" in read(), read()
        setval(task="flow")
        assert "Maximum flow 6" in read()
        setval(task="euler")
        assert "Open trail" in read()
        setval(task="communication")
        assert rows()[1][1:] == [2, 1, 1, 2, 1, 0], rows()[1]
    elif k == "projects":
        for ex in ["fair", "robot", "concert", "garden", "launch", "parallel"]:
            setval(projectExample=ex)
            tasks = rows()[1:]
            assert tasks
            for r in tasks:
                dur, es, ef, ls, lf, slack = map(float, r[2:8])
                near(ef - es, dur)
                near(lf - ls, dur)
                near(ls - es, slack)
                assert slack >= 0
            assert (
                "Earliest finish " + str(int(max(float(r[4]) for r in tasks))) + " days"
                in read()
            )
    elif k == "target":
        click("newTarget")
        click("revealTarget")
        assert " = " in body(), body()[-350:]
        assert p.evaluate(r"""()=>{for(let i=0;i<100;i++){
   const q=Games.targetPuzzle(i%2?'easy':'standard'),ns=q.nums.slice();
   let s=q.solution.split(' = ')[0];
   for(const x of s.match(/\d+/g)){let j=ns.indexOf(+x);if(j<0)return false;ns.splice(j,1)}
   while(s.includes('(')){
    const old=s;s=s.replace(/\((\d+) ([+×−]) (\d+)\)/g,(_,a,op,b)=>String(op==='+'?+a + +b:op==='×'?a*b:a-b));
    if(s===old)return false;
   }
   if(+s!==q.target)return false;
  }return true}""")
    elif k == "bingo":
        products = p.evaluate("Games.products.map(n=>[n,...Games.fact(n)])")
        assert {n for n, a, b in products} == {
            a * b for a in range(1, 13) for b in range(1, 13)
        }
        assert all(n == a * b and 1 <= a <= 12 and 1 <= b <= 12 for n, a, b in products)
    elif k == "risk":
        p.evaluate("Math.random=()=>0.55")
        click("paperRoll")
        assert "Unbanked round score: 4" in body(), body()[-530:]
        click("paperRoll")
        assert "Unbanked round score: 8" in body()
        p.evaluate("Math.random=()=>0")
        click("paperRoll")
        assert "Unbanked round score: 0" in body()
    elif k == "pirate":
        assert p.evaluate("Games.pirateTiles().length") == 49
        assert p.evaluate("""()=>{let a=Games.teacherPlayer(),b=Games.teacherPlayer();a.cash=20;b.cash=50;
  let v=Games.pirateAction([a,b],'ship',0,1);v=Games.pirateAction(v,'double',0);
  return Games.pirateAction(v,'bank',0).map(p=>[p.bank,p.cash])}""") == [
            [140, 0],
            [0, 0],
        ]
    elif k == "cray":
        assert (
            p.evaluate("""()=>{const c=Games.defaults,f=Games.planFleet(c,{boats:0,pots:2,shallow:3,deep:4},c);
   return [1,2,3,4,5,6].map(d=>{let u=Games.fish(f,Games.weather(d,'storm'),c);return [u.cash,u.pots]})}""")
            == [[81, 7]] * 3 + [[55, 3]] * 3
        )
    elif k == "ecology-lab":
        assert (
            p.evaluate("""()=>{let w={width:4,height:4,types:[0,1],points:[{x:0,y:0,species:0},{x:2,y:1,species:1},{x:3,y:3,species:0}]};
   let cells=Ecology.grid(w,2);return [Ecology.summary(w,cells).estimates,Ecology.summary(w,[cells[0]]).estimates,Ecology.count(w,cells[1])]}""")
            == [[2, 1], [4, 0], [0, 1]]
        )
    elif k == "natural-selection-lab":
        # Fixed numeric inputs only. Compare the chart's histogram and pair counts with enumeration.
        tests = p.evaluate(
            """()=>{let a=[0,2,5,7,15,21,24].map(n=>({g:[n]}));return [0,.1,.5,1].map(t=>[t,Evo.hist(a),Evo.pairRate(a,a,t,true)])}"""
        )
        v = [0, 2, 5, 7, 15, 21, 24]
        for t, h, y in tests:
            assert h == [v.count(i) for i in range(25)]
            near(y, sum(abs(a - b) / 24 <= t for a in v for b in v if a != b) / 42)
    else:
        raise ValueError("Missing check for " + k)


def switching(b, catalogue):
    errors = []
    c = setup(b)
    p = c.new_page()
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto(catalogue["patterns"], timeout=30000)
    p.locator("#uxMode").select_option("challenge")
    p.locator("#machineInput").fill("5")
    for key in ["area", "decimals", "transformations", "patterns"]:
        p.locator("#activity").select_option(key)
        p.wait_for_function("key => current===key", arg=key)
        p.locator("#uxAnswer").wait_for()
    assert p.locator("#machineInput").input_value() == "5"
    p.locator("#uxAnswer").fill("13")
    p.locator("#uxAnswer").press("Enter")
    assert p.locator("#uxFeedback").inner_text().startswith("Correct!")
    assert not errors, errors
    c.close()
    print("PASS challenge navigation")


def screen_checks(b, base, catalogue):
    switching(b, catalogue)
    for w in [1366, 390]:
        c = setup(b, w)
        p = c.new_page()
        p.goto(base, timeout=30000)
        for term, slug in [
            ("fractions", "fraction-lab"),
            ("gradient", "functions"),
            ("quadratic", "functions"),
            ("median", "statistics"),
            ("interest", "finance"),
            ("calculus", "calculus"),
            ("probability", "dice-lab"),
            ("box plots", "statistics"),
            ("simultaneous equations", "matrices-lab"),
        ]:
            p.locator("#search").fill(term)
            assert catalogue[slug] in p.locator("a.card:visible").evaluate_all(
                "aa=>aa.map(a=>a.href)"
            ), term
        p.locator("#search").fill("")
        if w == 390:
            assert p.locator(".card").first.bounding_box()["y"] < 450
            p.locator(".ux-topic-toggle").click()
            p.get_by_role("button", name="Probability", exact=True).click()
            assert p.locator(".card:visible").count() == 8
        for k, url in catalogue.items():
            if w == 1366 and k != "functions":
                continue
            pg = c.new_page()
            errors = []
            pg.on("pageerror", lambda e, errors=errors: errors.append(str(e)))
            assert pg.goto(url, timeout=20000).ok
            if "/labs/" in url:
                assert pg.evaluate("current") == k
            assert pg.evaluate("document.documentElement.scrollWidth") <= w, k
            if w == 390 and k in ["decimals", "patterns"]:
                pg.locator("#uxMode").select_option("challenge")
                if k == "decimals":
                    pg.locator("#uxSettings").click()
                    pg.locator("#fA").fill("2.3456")
                    pg.locator("#fRound").select_option("3")
                    pg.locator("#uxSettings").click()
                for ans, correct in (
                    [("2.345", False), ("2.346", True)]
                    if k == "decimals"
                    else [("14", False), ("11", True)]
                ):
                    pg.locator("#uxAnswer").fill(ans)
                    pg.locator("#uxAnswer").press("Enter")
                    assert (
                        pg.locator("#uxFeedback")
                        .inner_text()
                        .startswith("Correct!" if correct else "Not quite.")
                    )
            if k == "functions":
                assert pg.locator(".axis-tick").first.bounding_box()["height"] >= 11
            assert not errors, (k, errors)
            pg.close()
        c.close()
        print("PASS search and layout", w)


def main():
    if not __debug__:
        raise RuntimeError("Enable Python assertions")
    base = os.getenv("SITE_URL") or start()
    failures = []
    with sync_playwright() as pw:
        b = browser(pw)
        catalogue = links(setup(b).new_page(), base)
        assert len(catalogue) == 56
        assert not set(sys.argv[1:]) - catalogue.keys()
        shared = setup(b) if os.getenv("SITE_URL") else None
        for k, url in catalogue.items():
            if len(sys.argv) > 1 and k not in sys.argv[1:]:
                continue
            c = shared or setup(b)
            p = c.new_page()
            if shared:
                p.add_init_script(
                    "if (window === top) { localStorage.clear(); sessionStorage.clear(); }"
                )
            errors = []
            p.on("pageerror", lambda e, errors=errors: errors.append(e.stack[:320]))
            p.on(
                "requestfailed",
                lambda req, errors=errors: (
                    errors.append(req.url) if req.url.startswith(base) else None
                ),
            )
            try:
                assert p.goto(url, timeout=30000).ok
                check(k, p)
                assert not errors, errors
                print("PASS", k, flush=True)
            except Exception as e:  # noqa: BLE001 - collect failures across the full catalogue
                failures.append(k)
                print("FAIL", k, str(e)[:200], errors[:1], flush=True)
                traceback.print_exc(limit=2)
            finally:
                if shared:
                    p.close()
                else:
                    c.close()
        if shared:
            shared.close()
        if len(sys.argv) == 1:
            screen_checks(b, base, catalogue)
    if failures:
        sys.exit("Failed: " + " ".join(failures))


if __name__ == "__main__":
    main()
