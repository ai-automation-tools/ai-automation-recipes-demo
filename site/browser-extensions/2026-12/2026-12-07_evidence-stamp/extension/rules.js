// Control checks. Each one finds a label on the page, reads the value next to it,
// and tests the value against passRe. Mappings are examples; confirm yours with your auditor.
window.EVS_RULES = [
  { id: "mfa-admins", control: "SOC 2 CC6.1", label: "Require MFA for admin roles", labelRe: "require mfa.*admin", passRe: "^enforced for all", expect: "Enforced for all admins" },
  { id: "session-length", control: "SOC 2 CC6.1", label: "Maximum session length", labelRe: "maximum session", passRe: "^(\\d+ hours?|\\d+ minutes?)$", expect: "Hours, not days" },
  { id: "scim-deprovision", control: "SOC 2 CC6.2", label: "Deprovision on HR termination", labelRe: "deprovision", passRe: "^enabled", expect: "Enabled" },
  { id: "log-retention", control: "SOC 2 CC7.2", label: "Audit log retention", labelRe: "audit log retention", passRe: "^(3[6-9]\\d|[4-9]\\d\\d|\\d{4,}) days", expect: "365 days or more" },
  { id: "access-review", control: "SOC 2 CC6.3", label: "Quarterly access review campaign", labelRe: "access review", passRe: "^scheduled", expect: "Scheduled" }
];
