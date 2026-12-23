// 八十島崇ページのお問い合わせ → NY社と同じ Wix Forms（formId 6ac0569d…）へ送る。
import { createFormStore } from "/js/wix/form-store.js";

var FORM_ID = "6ac0569d-5380-4cc4-b9ef-8d0ec70bb0d2";
var store = createFormStore({ formId: FORM_ID });
var ready = new Promise(function (resolve) {
  store.subscribe(function (s) { if (s.form) resolve(s); });
});
store.start();

function v(f, n) { var el = f.querySelector('[name="' + n + '"]'); return el ? (el.value || "").trim() : ""; }
function phoneDigits(p) {
  var d = p.replace(/[^0-9+]/g, "");
  if (d.indexOf("+81") === 0) return d.slice(3);
  return d.replace(/^0/, "");
}

window.ySend = async function (f, ok) {
  var btn = f.querySelector('button[type="submit"]');
  btn.disabled = true;
  ok.textContent = "送信しています…";
  try {
    await ready;
    var nm = v(f, "nm").replace(/　/g, " ");
    var parts = nm.split(/\s+/);
    var last = parts[0] || nm;
    var first = parts.slice(1).join(" ") || "（名なし）";
    var lines = ["八十島崇のページからのお問い合わせ", "ご依頼内容：" + v(f, "k"), "お名前（入力のまま）：" + nm];

    store.setPhoneCountry("phone_a7", "JP");
    store.setValue("consult_type_a1", ["ナレーション・出演・警察監修のご依頼"]);
    store.setValue("message_a2", v(f, "m"));
    store.setValue("company_a3", v(f, "c"));
    store.setValue("last_name_a4", last);
    store.setValue("first_name_a5", first);
    store.setValue("email_a6", v(f, "e"));
    store.setValue("phone_a7", phoneDigits(v(f, "p")));
    store.setValue("referral_source_a8", ["その他"]);
    store.setValue("details_a9", lines.join("\n"));
    store.setValue("privacy_consent_a10", true);

    var res = await store.submit();
    var s = store.getState();
    if (res && s.outcome) {
      f.innerHTML = '<div class="thanks"><h3>お問い合わせを受け付けました</h3><p>2営業日以内に、ご入力のメールアドレスへご連絡します。</p></div>';
      return;
    }
    var errs = Object.keys(s.errors || {}).map(function (k) { return s.errors[k]; }).filter(Boolean);
    ok.textContent = errs.length ? "送信できませんでした：" + errs[0] : "送信できませんでした。時間をおいてもう一度お試しください。";
  } catch (e) {
    ok.textContent = "送信できませんでした。お手数ですが contact@yasojimatakashi.com へメールでお送りください。";
  }
  btn.disabled = false;
};