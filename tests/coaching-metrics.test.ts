import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calculateHoursFromTimeRange,
  convertMinutesInputToHours,
  isNewResourceWithinDays,
  NEW_RESOURCE_WINDOW_MS,
} from "../src/lib/coaching-metrics.ts";

describe("coaching-metrics", () => {
  it("calculates hours accurately from HH:mm ranges including non-30m durations", () => {
    assert.equal(calculateHoursFromTimeRange("10:00", "11:00"), 1);
    assert.equal(calculateHoursFromTimeRange("10:00", "11:30"), 1.5);
    assert.equal(calculateHoursFromTimeRange("10:00", "10:50"), 0.8);
    assert.equal(calculateHoursFromTimeRange("14:00", "14:00"), null);
    assert.equal(calculateHoursFromTimeRange("15:00", "14:00"), null);
  });

  it("converts minute inputs to hours with a 0.5h floor", () => {
    assert.equal(convertMinutesInputToHours(60), 1);
    assert.equal(convertMinutesInputToHours(90), 1.5);
    assert.equal(convertMinutesInputToHours(50), 0.8);
    assert.equal(convertMinutesInputToHours(20), 0.5);
  });

  it("marks resources within 30 days as new and older ones as not new", () => {
    const now = 1_700_000_000_000;
    assert.equal(isNewResourceWithinDays(now - 1000, now), true);
    assert.equal(isNewResourceWithinDays(now - NEW_RESOURCE_WINDOW_MS, now), true);
    assert.equal(isNewResourceWithinDays(now - NEW_RESOURCE_WINDOW_MS - 1, now), false);
  });
});
