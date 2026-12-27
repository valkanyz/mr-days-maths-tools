"""Exercise the studio on every route, plus projection, printing, sharing and phone use."""

from classroom import browser, setup, links, start, sync_playwright
import os
from playwright.sync_api import expect


def visit(p, url):
    response = p.goto(url, timeout=35000)
    assert response.ok if response else p.url == url, url


def acceptance(p, base):
    visit(p, base)
    p.fill("#search", "quadratic graphs")
    p.click(".st-shortcut a")
    p.wait_for_selector("#type")
    expect(p.locator("#type")).to_have_value("quadratic", timeout=15000)
    p.keyboard.press("p")
    p.click("#stMinimise")
    p.click(".st-float")
    p.keyboard.press("Escape")
    p.click("#uxDraw")
    p.click("#penBlue")
    area = p.locator(".ux-annotation").bounding_box()
    x, y = area["x"] + 100, area["y"] + 110
    p.mouse.move(x, y)
    p.mouse.down()
    p.mouse.move(x + 40, y + 20, steps=5)
    p.mouse.up()
    assert p.get_attribute(".ux-annotation path", "stroke") == "#1552bb"
    p.click("#inkUndo")
    assert not p.locator(".ux-annotation path").count()
    p.click("#inkDone")
    p.keyboard.press("z")
    p.click('.st-board button:text-is("Pin current")')
    p.keyboard.press("z")
    assert p.locator(".st-board article").count() == 2
    p.keyboard.press("Escape")
    visit(p, base + "labs/#integration")
    p.select_option("#intFamily", "custom")
    for expr in ["1/(3x-1)^2", "1/(9x^2-6x+1)"]:
        p.fill("#lower", "0")
        p.fill("#integrand", expr)
        p.locator("#integrand").blur()
        assert "0.333333" in p.inner_text("#viz")
        assert not p.inner_text("#results").strip()
        assert "Strip 2 area" not in p.inner_text("body")
        p.fill("#lower", "1")
        p.locator("#lower").blur()
        assert "reference) 0.1 " in " ".join(p.inner_text("#results").split())
    print(
        "PASS search preset, projection, ink, keyboard, comparison and equivalent integrals",
        flush=True,
    )


def studio(p, base):
    url = base + "studio/?view="
    visit(p, url + "plan&seed=1024")
    p.click("#add")
    p.click('button[aria-label="Move stage 5 earlier"]')
    p.click('button[aria-label="Remove stage 4"]')
    assert p.inner_text("#minutes") == "26 minutes"
    p.fill("#title", "Sequence – α <3")
    p.click("#save")
    p.click("#build")
    p.click("#load")
    assert p.input_value("#title") == "Sequence – α <3"
    link = p.evaluate('()=>encode(validate(get("lessons",[])[0]))')
    visit(p, url + "plan&shared=1#lesson=" + link)
    assert p.input_value("#title") == "Sequence – α <3"
    p.click("#run")
    p.click("#time")
    p.click("#time")
    assert p.inner_text("#time") == "Resume"
    for _ in range(3):
        p.click("#hint")
    assert "Answer" in p.inner_text("#working")
    p.click("#forward")
    assert p.is_disabled("#commit") and not p.locator("iframe").count()
    p.fill("#predict", "Mean rises by 2")
    p.click("#commit")
    frame = p.frame_locator("#live")
    frame.locator("#results").get_by_text("8.273", exact=True).wait_for()
    p.click("#after")
    frame.locator("#results").get_by_text("10.273", exact=True).wait_for()
    assert "Median 7 · IQR 5" in p.inner_text("#summary")
    p.click("#transfer")
    assert "15 with 29" in p.inner_text("#summary")
    p.click("#forward")
    p.click("#forward")
    assert p.locator(".choices button").count() == 4
    p.click("#forward")
    assert p.inner_text("#status") == "Lesson complete."
    visit(p, url + "plan&tool=functions")
    first = p.locator(".stageRow").first
    first.locator("[data-field=mode]").select_option("demo")
    first.locator("[data-field=preset]").select_option("quadratic")
    p.click("#run")
    expect(p.frame_locator("#live").locator("#type")).to_have_value(
        "quadratic", timeout=15000
    )
    visit(p, url + "browse")
    assert p.locator(".tile").count() == 56
    for code in "EAMS":
        p.select_option("#course", code)
        for u in "1234":
            p.select_option("#unit", u)
            assert p.locator(".tile").count() > 0, (code, u)
            assert p.locator("#sources a").count() == 2
    p.select_option("#course", "E")
    p.select_option("#unit", "4")
    assert "Loans and compound interest" in p.text_content("#results")
    visit(p, url + "quadratic")
    assert "Roots −1 and 3" in p.inner_text("#algebra")
    p.fill("#qk", "0")
    assert "Repeated root" in p.inner_text("#algebra")
    p.fill("#qk", "3")
    assert "No real roots" in p.inner_text("#algebra")
    p.select_option("#qa", "-3")
    p.fill("#qh", "-2")
    assert "Roots −3 and −1" in p.inner_text("#algebra")
    p.click('#values button[data-x="-1"]')
    assert "Point (−1, 0) · gradient −6" in p.inner_text("#caption")
    visit(p, url + "print&seed=801")
    p.click("#mix")
    p.select_option("#topic", "calculus")
    for fmt, n in [("practice", 6), ("retrieval", 6), ("mc", 6), ("ticket", 3)]:
        p.select_option("#format", fmt)
        assert (
            p.locator("#questions li").count() == p.locator("#answers li").count() == n
        )
        first = p.inner_text("#questions")
        p.click("#generate")
        assert first == p.inner_text("#questions")
    p.emulate_media(media="print")
    for part, other in [("Questions", "answers"), ("Answers", "questions")]:
        p.evaluate('part=>document.body.classList.add("print"+part)', part)
        assert not p.is_visible("#" + other)
        pdf = p.pdf(format="A4")
        assert pdf.startswith(b"%PDF-") and len(pdf) > 5000
        p.evaluate('part=>document.body.classList.remove("print"+part)', part)
    p.emulate_media(media="screen")
    with p.expect_download() as download:
        p.click("#download")
    assert download.value.suggested_filename.endswith("html")
    print(
        "PASS plan sharing, lesson run, prediction transfer, curriculum, linked quadratics and print",
        flush=True,
    )


def each(p, base, cats):
    for k, url in cats.items():
        visit(p, url)
        p.click("#lessonTools")
        href = p.locator('.st-panel a:text-is("Teach")').get_attribute("href")
        assert href.endswith("&tool=" + k), (k, href)
        p.keyboard.press("Escape")
        visit(p, href + "&seed=808")
        for _ in range(3):
            p.click("#hint")
        assert "Answer" in p.inner_text("#working"), k
        p.click("#next")
        for level in range(3):
            result = p.evaluate(
                """([k,level])=>{
             const q=question(k,808,level);
             activity(k,'practice',808,level);
             const submit=v=>{document.getElementById('response').value=v;document.getElementById('mark').requestSubmit()};
             submit(q.wrong);
             if(!document.getElementById('feedback').innerText.includes(q.feedback))return 'hint';
             submit(numberText(q.answer));
             if(!document.getElementById('feedback').classList.contains('success'))return 'key';
             activity(k,'check',808,level);
             const buttons=[...document.querySelectorAll('.choices button')];
             if(buttons.length!==4)return 'choices';
             buttons.find(b=>b.textContent===numberText(q.answer)).click();
             return document.getElementById('feedback').classList.contains('success')
            }""",
                [k, level],
            )
            assert result is True, (k, level, result)
        p.evaluate("k=>activity(k,'investigate',808,1)", k)
        p.fill("#predict", "Test two cases")
        p.click("#commit")
        p.frame_locator("#live").locator("#lessonTools").wait_for(
            state="attached", timeout=18000
        )
        assert p.frames[-1].url == url or any(f.url == url for f in p.frames), (
            k,
            url,
            p.frames[-1].url,
        )
        print("PASS studio", k, flush=True)


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions")
    base = os.getenv("SITE_URL") or start()
    with sync_playwright() as pw:
        b = browser(pw)
        c = setup(b)
        c.set_default_timeout(8500)
        p = c.new_page()
        errors = []
        p.on("pageerror", lambda e: errors.append(e.stack[:300]))
        cats = links(p, base)
        assert len(cats) == 56
        acceptance(p, base)
        studio(p, base)
        assert not errors, errors
        each(p, base, cats)
        assert not errors, errors
        c.close()
        c = setup(b, 390)
        p = c.new_page()
        for key in ["statistics", "networks", "fraction-lab"]:
            visit(p, cats[key])
            assert (
                p.locator("#viz svg text,#canvas svg text").first.bounding_box()[
                    "height"
                ]
                >= 14
            ), key
            p.click("[data-zoom]")
            assert p.is_visible(".st-board")
            p.keyboard.press("+")
            assert p.inner_text(".st-board output") == "260%"
            p.keyboard.press("Escape")
        for mode in [
            "plan",
            "browse",
            "quadratic",
            "trial",
            "print",
            "teach",
            "check",
            "investigate",
            "practice",
            "demo",
            "explore",
        ]:
            visit(p, base + "studio/?view=" + mode)
            assert p.evaluate("document.documentElement.scrollWidth") <= 390, mode
            assert p.is_visible("h1")
        print("PASS mobile studio, zoom and labels")


if __name__ == "__main__":
    main()
