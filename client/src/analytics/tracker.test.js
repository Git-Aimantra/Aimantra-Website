import { Events } from "./events";

describe("analytics events catalog", () => {
  it("exposes conversion and interaction names", () => {
    expect(Events.CONTACT_SUCCESS).toBe("generate_lead");
    expect(Events.WHATSAPP_CLICK).toBe("whatsapp_click");
    expect(Events.PHONE_CLICK).toBe("phone_click");
    expect(Events.EMAIL_CLICK).toBe("email_click");
    expect(Events.CTA_CLICK).toBe("cta_click");
  });
});
