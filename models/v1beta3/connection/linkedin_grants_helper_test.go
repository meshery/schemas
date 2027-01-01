package connection

import (
	"reflect"
	"testing"
)

// Intent (the LinkedIn schemas goal, and LinkedIn's rule
// that the Community Management application is the only product on its
// application, so it cannot request openid, profile or email): startLinkedInAuthorization requests the
// union of the grants a profile turned on, never more. The permission sets are
// typed here from LinkedIn's names, not read from the helper.
func TestLinkedInPermissionsForIsTheUnionOfTheGrants(t *testing.T) {
	for _, c := range []struct {
		name   string
		grants []LinkedInGrant
		want   []string
	}{
		{"posting alone", []LinkedInGrant{LinkedInGrantPosting},
			[]string{"openid", "profile", "email", "w_member_social"}},
		{"own figures alone adds no posting permission", []LinkedInGrant{LinkedInGrantOwnFigures},
			[]string{"r_member_postAnalytics", "r_member_profileAnalytics", "r_basicprofile"}},
		{"pages alone", []LinkedInGrant{LinkedInGrantPages},
			[]string{"r_organization_followers", "r_organization_social", "rw_organization_admin", "r_basicprofile"}},
		{"posting and own figures", []LinkedInGrant{LinkedInGrantOwnFigures, LinkedInGrantPosting},
			[]string{"r_member_postAnalytics", "r_member_profileAnalytics", "w_member_social", "r_basicprofile"}},
	} {
		t.Run(c.name, func(t *testing.T) {
			got, err := LinkedInPermissionsFor(c.grants)
			if err != nil {
				t.Fatal(err)
			}
			if !reflect.DeepEqual(got, c.want) {
				t.Errorf("permissions = %v, want %v", got, c.want)
			}
		})
	}
}

// The three refusals are the ones the operation reports as grants-invalid.
func TestLinkedInPermissionsForRefusesInvalidGrantLists(t *testing.T) {
	for name, grants := range map[string][]LinkedInGrant{
		"empty":    nil,
		"repeated": {LinkedInGrantPosting, LinkedInGrantPosting},
		"unknown":  {LinkedInGrantPosting, "admin"},
	} {
		if got, err := LinkedInPermissionsFor(grants); err == nil {
			t.Errorf("%s list was accepted: %v", name, got)
		}
	}
}

// No permission may belong to two grants, so a union never has to choose and a
// grant never widens another.
func TestLinkedInGrantsShareNoPermission(t *testing.T) {
	owner := map[string]LinkedInGrant{}
	for _, g := range []LinkedInGrant{LinkedInGrantPosting, LinkedInGrantOwnFigures, LinkedInGrantPages} {
		permissions := g.Permissions()
		if len(permissions) == 0 {
			t.Errorf("grant %s owns no permission", g)
		}
		for _, p := range permissions {
			if other, ok := owner[p]; ok {
				t.Errorf("permission %s belongs to %s and %s", p, other, g)
			}
			owner[p] = g
		}
	}
	if LinkedInGrant("admin").Permissions() != nil {
		t.Error("a value that is not a grant must own no permission")
	}
}

// Intent (review comment on the helper): a caller that edits the permissions
// it was given must not change what every later sign-in requests.
func TestLinkedInPermissionsForReturnsACopy(t *testing.T) {
	first, err := LinkedInPermissionsFor([]LinkedInGrant{LinkedInGrantPosting})
	if err != nil {
		t.Fatal(err)
	}
	first[0] = "w_member_social"
	got, err := LinkedInPermissionsFor([]LinkedInGrant{LinkedInGrantPosting})
	if err != nil {
		t.Fatal(err)
	}
	if got[0] != "openid" {
		t.Errorf("first permission = %q after a caller edited its copy, want openid", got[0])
	}
}
