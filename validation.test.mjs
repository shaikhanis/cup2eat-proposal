import test from "node:test";
import assert from "node:assert/strict";
import { issue, validLead, today } from "./public/validation.js";
test("Indian mobile format, dates, name and PIN", () => {
  for (const p of ["6000000000", "7000000000", "8000000000", "9000000000"])
    assert.equal(issue("Phone", p), "");
  for (const p of [
    "+919000000000",
    "90000000000",
    "900000000",
    "1234567890",
    "999999999a",
    " 9000000000",
    "90000 00000",
    9000000000,
  ])
    assert(issue("Phone", p));
  assert(issue("Date", "2031-02-29"));
  assert.equal(issue("Date", today()), "");
  assert.equal(issue("City", "नई दिल्ली"), "");
  assert(issue("Name", "<>"));
  assert(issue("PIN", "012345"));
});
test("wholesale count and consent", () => {
  const d = {
    Name: "Test Person",
    City: "Delhi",
    PIN: "110001",
    Phone: "9000000000",
    message: "Test",
    Business: "Restaurant",
    Guests: "2",
    Servings: "5",
    Date: today(),
    consent: "on",
    items: [{ id: 0, qty: 10 }],
  };
  assert(validLead(d));
  assert(!validLead({ ...d, Guests: "1" }));
  assert(!validLead({ ...d, consent: "off" }));
});
