// Barrel for the typed mock service layer. Each service returns Promises,
// simulates latency + errors, and is replaceable by a real API implementation.
export { authentication_service } from './authentication_service';
export { registration_service } from './registration_service';
export { package_service } from './package_service';
export { onboarding_service, create_empty_draft } from './onboarding_service';
export { organization_service } from './organization_service';
export { company_service } from './company_service';
export { branch_service } from './branch_service';
export { department_service } from './department_service';
export { people_service } from './people_service';
export { membership_service } from './membership_service';
export { role_service } from './role_service';
export { permission_service } from './permission_service';
export { subscription_service } from './subscription_service';
export { billing_service } from './billing_service';
export { provisioning_service, build_initial_job } from './provisioning_service';
export { audit_service, record_audit } from './audit_service';
export { localization_service } from './localization_service';
export { platform_service } from './platform_service';
export { build_session_for_person, apply_context } from './session_service';
