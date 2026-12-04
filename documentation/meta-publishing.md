# Facebook and instagram publishing setup

Keep the intended Facebook Page, Instagram profile, account linkage, and verified permissions in the ignored `.posthaste/` workspace. Threads authorisation is separate and does not grant Facebook or Instagram publishing permissions.

## Integration status

Posthaste provides direct adapters for Facebook Pages and Instagram professional accounts linked to a Page. The coordinator supports network-specific drafts, account checks, dry runs, and the existing per-network publication history for both networks. The project configuration includes all seven required API targets. Track remaining account authorisation and publication readiness in [the readiness issue](https://github.com/davidsneighbour/samui-samui.de/issues/1950).

Keep local authorisation, account checks, readiness records, and required network drafts in the ignored `.posthaste/` workspace. Consult that workspace for the current setup state; this document describes the integration requirements rather than a dated account snapshot.

## Account and application setup

For the Facebook Login route, Instagram must be a professional Business or Creator account linked to the Facebook Page. Confirm that the intended Instagram profile has this account type and that the managing Facebook user has publishing access to the intended Page. The linked profiles alone do not establish these permissions.

In Meta for Developers, inspect whether the existing application offers Facebook Page and Instagram publishing use cases. If the Threads application cannot add those use cases, create a separate application for Facebook and Instagram. The dashboard's available use cases determine the next steps; do not assume the Threads app can be extended.

The expected Facebook Login permissions for the combined workflow are `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`, and `instagram_content_publish`. Meta may require additional business-related permissions for the particular portfolio; request those only if the account discovery or dashboard requires them. Authorise the managing user, obtain the target Page access token, and discover the linked Instagram professional account ID. Keep credentials in `.posthaste/`, never in tracked configuration or documentation.

## Obtain a page access token

Open [Graph API Explorer](https://developers.facebook.com/tools/explorer/) with the Facebook account that manages the intended Page, and select the application configured for Facebook and Instagram. Generate a User access token with the publishing and discovery permissions listed above, and grant access to the intended Page. This is separate from Threads authorisation.

For durable use, exchange the User token for a long-lived User token through a private server-side request using the application credentials. Use that token to request `GET /me/accounts?fields=id,name,tasks,access_token`. Choose the intended Page by its ID and name; its `access_token` field is the Page token. A Page token derived from a long-lived User token has no scheduled expiry, but it can still be invalidated. Check it through Meta's Access Token Debugger and retain renewal details in `.posthaste/`.

Query `GET /<PAGE_ID>?fields=instagram_business_account{id,username}` to obtain and verify the linked professional Instagram account. Store the Page token, Page ID, and Instagram account ID in the local credential file in `.posthaste/`, using the environment mappings in the root configuration. Keep token responses private. Run the non-publishing account checks before using the adapters.

See [Meta's Explorer guide](https://developers.facebook.com/docs/graph-api/guides/explorer/), [Instagram account discovery](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-facebook-login/get-started), and [long-lived token guidance](https://developers.facebook.com/documentation/facebook-login/guides/access-tokens/get-long-lived) for the current authorisation steps. Missing permissions or use cases must be resolved in the application's dashboard; an empty Page list does not prove that the account has no Pages.

## Post formats and verification

Facebook Page posts can contain text and a website link, or an approved local photo with caption and alt text. Local photos use a conservative 4 MB limit and must be JPEG, PNG, or GIF. Instagram publishing requires media and a caption; the existing text-only introduction is not sufficient. The Instagram adapter supports a single JPEG image with a caption and alt text. Select and approve its image before publishing. Meta must be able to fetch the image from a public HTTPS URL for the image-container workflow. The adapter enforces a conservative 8 MB limit and an aspect ratio between 4:5 and 1.91:1. It never crops or replaces an approved image automatically. If other networks use a local image, supply its hosted counterpart through `--instagram-image-url`; the downloaded bytes must match the approved local file.

Use the coordinator’s `--check --to facebook,instagram` mode to verify the Page token identity and the linked professional Instagram account without publishing. Use `--dry-run` with the prepared local drafts to validate routing and payloads without network requests. A dry run cannot establish that hosted media is reachable; real publication validates the public Instagram image before any selected network is published.

Before publishing, verify the Facebook Page ID and name, the Instagram account ID and username, and token permissions. A credential or payload check is not proof that publishing will succeed. Keep confirmed publication records in `.posthaste/`, and report the actual API result and permalink.

Requests have bounded timeouts, and publication is not automatically retried. Instagram creates a container, checks its processing state, then publishes it once. If a publish result is ambiguous, inspect the account before retrying. Retain a successful publication ID even if a subsequent permalink lookup fails, because reposting would create a duplicate.

## References

* [Meta's Instagram API collection](https://www.postman.com/meta/workspace/instagram/documentation/23987686-9386f468-7714-490f-9bfc-9442db5c8f00) documents the Facebook Login route and professional-account requirement.
* [Meta's Facebook API collection](https://www.postman.com/meta/facebook/documentation/r56bjfd/facebook-api?entity=request-23987686-0b79260c-96bd-49de-875b-6076213785fc) documents discovering managed Pages and their access tokens.
