from __future__ import annotations

from collections.abc import Mapping
from typing import Any, Self, TypeVar, cast
from uuid import UUID

from attrs import define as _attrs_define

from ..types import UNSET, Unset

T = TypeVar("T", bound="GetUserKeysResponse403Type0PlanRequirement")


@_attrs_define
class GetUserKeysResponse403Type0PlanRequirement:
    """The call needs a feature or a plan that the acting organization's subscription does not include. Present only on a
    refusal whose cause is the plan, never on a permission refusal. Nothing was done by the request; the same call
    succeeds once the organization is on one of `eligiblePlans`.

        Attributes:
            organization_id (UUID): The organization whose plan was checked, the acting organization of the call.
            current_plans (list[str]): The names of the plans the organization's active or trialing subscriptions are on.
                Empty when the organization has no such subscription.
            eligible_plans (list[str]): The names of the plans that include what the call needs. Empty when no plan offered
                today includes it.
            upgrade_roles (list[str]): The organization roles whose members may change the plan, for example `Organization
                Admin`. A caller in none of them asks a person who is.
            feature (str | Unset): The feature the call needs, a `FeatureName` value (v1beta1/feature). Absent when the call
                needs a plan by name rather than a feature.
            feature_title (str | Unset): The feature's name in human terms, the `x-enumTitles` entry of `FeatureName`, for a
                sentence a person reads. Present exactly when `feature` is.
            upgrade_url (str | Unset): Where a person changes the organization's plan: the provider's plans page, taken from
                the provider's configuration and never built from the request's host. Absent when the provider configures none.
    """

    organization_id: UUID
    current_plans: list[str]
    eligible_plans: list[str]
    upgrade_roles: list[str]
    feature: str | Unset = UNSET
    feature_title: str | Unset = UNSET
    upgrade_url: str | Unset = UNSET

    def to_dict(self) -> dict[str, Any]:
        organization_id = str(self.organization_id)

        current_plans = self.current_plans

        eligible_plans = self.eligible_plans

        upgrade_roles = self.upgrade_roles

        feature = self.feature

        feature_title = self.feature_title

        upgrade_url = self.upgrade_url

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "organizationId": organization_id,
                "currentPlans": current_plans,
                "eligiblePlans": eligible_plans,
                "upgradeRoles": upgrade_roles,
            }
        )
        if feature is not UNSET:
            field_dict["feature"] = feature
        if feature_title is not UNSET:
            field_dict["featureTitle"] = feature_title
        if upgrade_url is not UNSET:
            field_dict["upgradeUrl"] = upgrade_url

        return field_dict

    @classmethod
    def from_dict(cls, src_dict: Mapping[str, Any]) -> Self:
        d = dict(src_dict)
        organization_id = UUID(d.pop("organizationId"))

        current_plans = cast(list[str], d.pop("currentPlans"))

        eligible_plans = cast(list[str], d.pop("eligiblePlans"))

        upgrade_roles = cast(list[str], d.pop("upgradeRoles"))

        feature = d.pop("feature", UNSET)

        feature_title = d.pop("featureTitle", UNSET)

        upgrade_url = d.pop("upgradeUrl", UNSET)

        get_user_keys_response_403_type_0_plan_requirement = cls(
            organization_id=organization_id,
            current_plans=current_plans,
            eligible_plans=eligible_plans,
            upgrade_roles=upgrade_roles,
            feature=feature,
            feature_title=feature_title,
            upgrade_url=upgrade_url,
        )

        return get_user_keys_response_403_type_0_plan_requirement
