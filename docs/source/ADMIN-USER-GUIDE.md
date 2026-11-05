# AB Collection by Aadya Admin User Guide

| Document control | Value |
|---|---|
| Version | 1.3 published owner-confirmed edition |
| Date | 2026-11-05, Asia/Calcutta |
| Source baseline | `main`, `7a8109d87088707539eb3c2ba3bff48bfbe985b9` |
| Audience | Website owner and authorized store administrators |
| Verification | Controls checked against local source; Production screenshot origin owner-confirmed; no independent hosted functional or staff-procedure verification |
| Related documents | [Technical Architecture](TECHNICAL-ARCHITECTURE.md), [Developer Operations](DEVELOPER-OPERATIONS.md), [Service Ownership Handover](SERVICE-OWNERSHIP-HANDOVER.md) |

This guide explains the controls implemented in this version. It is not permission to change a live store or move money. Use the correct environment and follow the owner's approval policy. Client service ownership, recurring billing, exclusive store-admin control, completed account handover, website acceptance and Pavan's future technical maintenance/support are owner-confirmed in the [ownership checklist](../planning/publishing/OWNER-VERIFICATION-CHECKLIST.md#owner-confirmed-facts). Other hosted settings and staff procedures remain `PENDING OWNER VERIFICATION`. Backup and recovery responsibility is **Not yet decided**.

Version 1.2 includes exactly one representative supplied screenshot for each S01-S16 entry, placed beside its subject chapter and indexed in chapter 17. Six images use irreversible opaque redactions; originals are excluded from the published guide. These images illustrate the visible controls only, not every procedural state. The owner confirms all sixteen images are actual Production-environment screenshots (statement recorded 2026-11-05). Exact capture date/operator, URL, viewport/DPR, deployed version and media rights remain `PENDING OWNER VERIFICATION`. The synchronized Admin PDF is version 1.3. Source references let a developer verify procedures against the implementation.

## Contents

1. [Login access and safe use](#1-login-access-and-safe-use)
2. [Dashboard and navigation](#2-dashboard-and-navigation)
3. [Adding editing and hiding products](#3-adding-editing-and-hiding-products)
4. [Categories and homepage collections](#4-categories-and-homepage-collections)
5. [Prices variants and inventory](#5-prices-variants-and-inventory)
6. [Images](#6-images)
7. [Banners and website content](#7-banners-and-website-content)
8. [Sale campaigns](#8-sale-campaigns)
9. [Coupons](#9-coupons)
10. [Customers and enquiries](#10-customers-and-enquiries)
11. [Orders and fulfilment](#11-orders-and-fulfilment)
12. [Cancellation requests](#12-cancellation-requests)
13. [Refund settings and processing](#13-refund-settings-and-processing)
14. [Store settings](#14-store-settings)
15. [Common errors](#15-common-errors)
16. [Daily and weekly maintenance](#16-daily-and-weekly-maintenance)
17. [Screenshot index and evidence limits](#17-screenshot-index-and-evidence-limits)
18. [Verification and remaining limits](#18-verification-and-remaining-limits)

## 1. Login access and safe use

### 1.1 Open the admin panel

**Purpose:** Access the protected store manager. **Prerequisites:** Your own approved Firebase account, administrator access exclusively authorized by the client and provisioned by an approved operator, the correct website address/environment and permission to operate it.

1. Open `/admin` on the owner-approved website. The actual Production deployment is `PENDING OWNER VERIFICATION`; do not assume an unfamiliar preview link is the live store.
2. If shown **Admin sign-in required**, select **Sign in**.
3. Enter your email and password in the login form. Use **Remember me** only on a private, trusted device. Submit the login form.
4. After signing in, confirm that you see **AB Collection Admin** and the expected store-manager navigation. Reopen `/admin` if the flow has returned elsewhere.
5. On a small screen, use the button labelled **Open admin menu** to show the navigation.

**Expected result:** An authorized admin can open the panel. A normal customer account does not become an administrator through registration; an authenticated user without the trusted admin permission is redirected away.

**Common mistakes:** Using a customer account, an old bookmark for another environment, or assuming a successful login automatically grants admin rights. Ask the developer to check access; do not create more accounts as a workaround.

**Safety:** Use individual staff accounts. Do not share passwords or ask someone to send a login token. Opening the admin panel can run legacy-order migration and load protected records; do not use a live panel for screenshots or training without authorization.

Sources: [App access guards](../../src/App.tsx), [login form](../../src/components/auth/AuthPage.tsx), [identity checks](../../src/firebase/auth.ts), [admin loading](../../src/components/admin/AdminPortalPage.tsx), [CMS migration](../../src/services/cmsRepository.ts).

### 1.2 Reset a password or refresh access

**Purpose:** Recover account access or pick up a newly granted permission. **Prerequisites:** Access to the registered email and an approved account.

1. On the login form, select **Forgot Password?**.
2. Enter your registered email and submit the reset form. Follow the email instructions if received; check spam and the account spelling if it does not arrive.
3. The form deliberately gives a generic reset notice. This does not confirm to a visitor that a particular account exists.
4. If a client-authorized operator has changed your admin permission, use **Logout**, then sign in again and revisit `/admin`.
5. If access still fails, report the error text, approximate time and environment privately to the developer. Do not include your password or reset link.

**Expected result:** Password reset is handled by Firebase; refreshed login can pick up approved permission changes. **Common mistakes:** Treating a missing email as proof the account does not exist, or assuming resetting a password grants an admin role. **Safety:** Never forward reset links; avoid Remember me on shared devices. Source: [AuthPage](../../src/components/auth/AuthPage.tsx), [auth service](../../src/firebase/auth.ts).

### 1.3 Understand what a save means

For every procedure below, wait until saving finishes and check for an error or success notice. Reopen the record and check the public page where appropriate. An image upload finishing, a form closing or a button becoming available is not a substitute for checking the saved result. Do not repeatedly click a busy financial control. If a live page differs from this guide, stop and have the developer compare the deployed version.

<figure class="admin-screenshot" id="s01">
<h3>S01 / Protected admin access</h3>
<img src="../screenshots/admin/published-v1.2/S01-admin-v1.2.png" alt="S01: Protected admin access">
<figcaption>The signed-out access guard and Sign in button. The login form is not pictured. Actual Production screenshot, owner-verified 2026-11-05; exact capture metadata and deployed SHA not independently verified.</figcaption>
</figure>

## 2. Dashboard and navigation

**Purpose:** Find the correct work area and notice records needing attention. **Prerequisites:** Signed-in administrator and successfully loaded store data.

The current navigation labels are:

| Menu | Use |
|---|---|
| Dashboard | Store metrics, recent orders and inventory alerts |
| Products | Add/edit, Enable/Disable and Archive catalog products |
| Categories | Category names, order, visibility and registration |
| Orders | Search/filter orders, export visible results, fulfilment and cancellation/refund panels |
| Customers | Read-only customer names and email list |
| Inventory | Focused stock editing and stock filters |
| Marketing / Sale Campaigns | Campaign creation, membership, scheduling and publication |
| Banners | Manual homepage banner records |
| Website Content | Homepage/discovery/footer text |
| Contact Information | Business contact fields and links |
| About Us | About-page content and image |
| Customer Enquiries | Messages, status and external reply links |
| Settings | Refund execution controls, inventory threshold and checkout charges |
| Logout | End the current session |

1. Open **Dashboard** and wait for data to load.
2. Review **Verifying payments**, **Manual review**, **Failed payments**, **Refund updates**, **Low stock** and **Out of stock** before processing work.
3. Use the menu or dashboard shortcuts such as **Manage orders**, **Manage products**, **Manage banners** and **Add product**.
4. Inventory alert shortcuts can open products needing attention or fully out of stock.
5. If the panel reports a load error, use the displayed **Retry** and check connectivity/access. Do not operate from a partially failed snapshot as if it were current.

**Expected result:** You can locate the right records. **Net captured online INR** is based on the application's verified payment/refund evidence; it is not a bank settlement report, tax filing or a complete accounting statement. **Completed orders**, **Paid orders** and **Order requests** measure different things.

**Common mistakes:** Treating every order request as paid, every low-stock product as completely sold out, or assuming customer counts are a marketing subscriber list. **Safety:** Keep customer details and financial summaries private; accounts with this admin role have broad capabilities, not separate staff roles in this UI.

Sources: [navigation/dashboard](../../src/components/admin/AdminPortalPage.tsx), [payment metrics](../../src/utils/paymentState.ts), [inventory metrics](../../src/utils/inventoryData.ts).

<figure class="admin-screenshot" id="s02">
<h3>S02 / Dashboard and navigation</h3>
<img src="../screenshots/admin/published-v1.2/S02-admin-v1.2.png" alt="S02: Dashboard and navigation">
<figcaption>Desktop dashboard and sidebar. Customer/order details and business financial metrics are redacted; mobile navigation is not pictured. Actual Production screenshot, owner-verified 2026-11-05; exact capture metadata and deployed SHA not independently verified.</figcaption>
</figure>

## 3. Adding editing and hiding products

### 3.1 Add a product

**Purpose:** Publish an accurate catalog item. **Prerequisites:** Approved product name, unique SKU, category, actual prices/stock, rights to images and accurate options.

1. Select **Products**, then **Add product**.
2. Enter **Product name** and **SKU**. Use a unique SKU; differences in letter case are not a reliable way to make duplicates.
3. Select **Category**. If necessary, use **Create a category without leaving this product**, enter **New category name**, then **Create category**. This creates the category separately; abandoning the product form does not undo it.
4. Enter **Selling price (INR)** and the correct stock. Follow chapter 5 for MRP/discount and variant stock.
5. Complete only relevant optional fields: subtitle, description, material/fabric, occasion, care instructions, sizes, colors and specifications. Leave unsupported product facts blank.
6. Open **Other optional product details** when applicable. Set tailoring availability/fee, tags and relevant garment details without inventing certifications or measurements.
7. Add approved primary/additional and color images as described in chapter 6.
8. Review **Published**, **Ready to ship**, **Bestseller**, **New arrival** and **Handloom certified (only if verified)**. Set only truthful flags.
9. Select **Save product** once and wait for the result.
10. Search for the saved SKU in Products, reopen it and check the public listing/details if published.

**Expected result:** The record retains the entered fields; a published eligible item appears in the catalog. A saved draft with Published off is not public shopping inventory.

**Common mistakes:** Duplicate SKU, missing category, treating optional fields as mandatory, wrong variant quantities, image upload without saving, or selecting a certification because it looks attractive. **Safety:** Price/publication changes can affect active customer shopping. Use real availability, not estimated replenishment presented as ready stock.

Sources: [ProductEditor](../../src/components/admin/ProductEditor.tsx), [validation/normalization](../../src/utils/productData.ts), [CMS product writes](../../src/services/cmsRepository.ts).

### 3.2 Edit or temporarily hide an item

**Purpose:** Correct a record or stop displaying it without archiving. **Prerequisites:** The exact SKU and approved change.

1. In **Products**, use **Search product, SKU, or category**.
2. Check the SKU, then choose **Edit**.
3. Change the intended fields only. Review prices, options and stock before **Save product**.
4. To hide temporarily, use **Disable** in the product row or clear **Published** in the editor and save. To republish a hidden row, use **Enable** or Published and save.
5. Verify the saved row and the public storefront. If an inventory-changed error occurs, reload current stock rather than forcing an older edit through.

**Expected result:** Saved fields change; a disabled product is not offered by the storefront. **Common mistakes:** Editing a similarly named item, assuming hidden means deleted from the database, or overwriting newer stock with a stale form. **Safety:** Existing order snapshots remain historical purchase records; do not try to rewrite them from catalog edits.

Sources: [product table/actions](../../src/components/admin/AdminPortalPage.tsx), [CMS transactions](../../src/services/cmsRepository.ts), [public product normalization](../../src/utils/productData.ts).

### 3.3 Archive a product

**Purpose:** Remove an item from normal published/admin product views. **Prerequisites:** Owner-approved archival decision and correct SKU; understand that this differs from Disable.

1. Locate the product in **Products**.
2. Select **Archive** and read the confirmation naming the item.
3. Confirm only if you intend to remove it from the public catalog.
4. Check the remaining catalog. Record the archived SKU in the approved internal record if required by the owner.

**Expected result:** The repository marks the record archived and normal product loading excludes it. The visible panel does not provide a general Restore archive button. Ask the developer for an approved restoration if needed; do not recreate a duplicate SKU as a shortcut.

**Common mistakes:** Using Archive for a short stock outage or expecting Enable on an archived row. **Safety:** Prefer Disable for a reversible visibility change; do not use archival to erase financial history or customer orders.

Sources: [Archive action](../../src/components/admin/AdminPortalPage.tsx), [archiveProduct](../../src/services/cmsRepository.ts), [archived filtering](../../src/utils/productData.ts).

<figure class="admin-screenshot" id="s03">
<h3>S03 / Products table</h3>
<img src="../screenshots/admin/published-v1.2/S03-admin-v1.2.png" alt="S03: Products table">
<figcaption>Catalog rows and Add product, Edit, Disable and Archive controls. The Add/Edit forms are not pictured here. Actual Production screenshot, owner-verified 2026-11-05; exact capture metadata and deployed SHA not independently verified.</figcaption>
</figure>

## 4. Categories and homepage collections

### 4.1 Create, order or hide a category

**Purpose:** Keep products organized and homepage collections accessible. **Prerequisites:** Approved category name and understanding of products using it.

1. Open **Categories**. In **Add category**, enter **Category name**.
2. Review the **URL preview**, then choose **Create category**. The URL slug is generated from the name.
3. In the category row, use the name field, **Order** number and **Active** checkbox. Select that row's **Save** after changes.
4. Lower order numbers appear earlier; equal ordering also uses the saved category names.
5. Recheck the homepage **Shop by Collection** and its destination listing.

**Expected result:** Active categories with eligible products appear on the homepage/menu in the established order. Empty categories do not get a homepage card merely because they were created. The storefront needs loaded catalog/category data; a load error is not solved by creating duplicate categories.

**Common mistakes:** Creating several near-identical names, expecting an empty category to appear, or assuming Active off removes all products from general Shop results. Category navigation eligibility and product publication are different controls.

**Safety:** Slugs remain stable after creation to protect existing links. The row prevents renaming categories still used by loaded products; deleting also checks use. Do not rename product categories manually to bypass this safeguard.

Sources: [CategoryManager](../../src/components/admin/AdminPortalPage.tsx), [categoryData](../../src/utils/categoryData.ts), [CMS category checks](../../src/services/cmsRepository.ts), [homeCollections](../../src/utils/homeCollections.ts).

### 4.2 Category images, older categories and deletion

**Purpose:** Understand card images and avoid unsupported operations. **Prerequisites:** Current category/product records and permission for any deletion.

1. For an unexpected homepage image, check the relevant product's primary/color images. The homepage prefers an existing category image, otherwise a deterministic matching eligible product image, otherwise a neutral placeholder.
2. This category table has no category-image upload/editor control. Ask the developer to review an existing category image rather than looking for an invented Upload category image button.
3. If **Legacy product categories** appears, review the displayed names and use the corresponding **+ category-name** control only to register an intended existing name.
4. To delete an unused category, select its **Delete** and confirm. Move/archive products using it first under an approved plan; in-use deletion is blocked.

**Expected result:** Navigation reflects registered active, populated categories. **Common mistakes:** Uploading unrelated product images just to influence a card, deleting a category to change its URL, or assuming an image placeholder means the category route is broken. **Safety:** Preserve customer-facing links; no general automatic redirect manager is provided here.

Sources: [category manager](../../src/components/admin/AdminPortalPage.tsx), [image priority](../../src/utils/homeCollections.ts), [collection links](../../src/components/home/ShopByCollection.tsx).

<figure class="admin-screenshot" id="s07">
<h3>S07 / Category management</h3>
<img src="../screenshots/admin/published-v1.2/S07-admin-v1.2.png" alt="S07: Category management">
<figcaption>Category table and Add category form. The public Shop by Collection row is not pictured. Actual Production screenshot, owner-verified 2026-11-05; exact capture metadata and deployed SHA not independently verified.</figcaption>
</figure>

## 5. Prices variants and inventory

### 5.1 Set selling price, MRP and discount

**Purpose:** Display an accurate product price. **Prerequisites:** Approved amounts in INR and the correct SKU.

1. Open the product editor and enter **Selling price (INR)**.
2. If a genuine MRP/reference price applies, enter **Original price / MRP (optional)**. It must not be lower than the selling price.
3. To calculate from a discount, enter **Discount %** with the valid MRP. Check the selling-price/savings summary.
4. Read the mode notice: editing selling price makes later MRP changes keep that selling price; editing discount makes later MRP changes keep that entered discount.
5. Confirm the intended final INR amounts, then **Save product** and inspect the public result.

**Expected result:** Price/MRP/discount stay consistent; invalid pricing is blocked. **Common mistakes:** Entering paise instead of rupees, using an invented MRP, ignoring recalculation after changing a field, or confusing product discount with a campaign discount. **Safety:** A very small positive catalog price is not a promise that every checkout meets the provider's minimum payable amount. Never perform a LIVE charge simply to verify a label.

Sources: [pricing controls](../../src/components/admin/ProductEditor.tsx), [pricing rules](../../src/utils/productPricing.ts), [checkout minimum/totals](../../server/payments/checkout.ts).

### 5.2 Define sizes, colors and stock model

**Purpose:** Offer only available combinations. **Prerequisites:** Confirmed size/color list and physical stock count.

1. In **Available sizes (optional)**, choose a relevant suggested size or enter a custom value and **+ Add**. Select an existing size chip to remove it.
2. Under **Available colors / shades (optional)**, choose **+ Add color**, enter **Color name**, optional valid hex code and color-specific images. **Remove** deletes that color from the draft.
3. If sizes/colors exist but variant stock is not configured, **Product stock** is one shared pool, not separate stock for each option.
4. To track actual combinations, choose **Configure variant stock**. Enter a nonnegative whole-number stock for each row under **Inventory by variant**.
5. New combinations start at zero. Review rows removed by deleting sizes/colors. The total becomes calculated and Product stock is disabled.
6. **Use shared product stock** switches away from per-variant tracking; use only after checking the intended stock model. Recheck the total before saving.
7. Select **Save product** and inspect the saved combinations.

**Expected result:** Customers see saved options; stock is either a shared pool or the exact saved combination ledger. **Common mistakes:** Counting one unit in every row, assuming suggested sizes are already saved, removing an option without reviewing existing work, or switching stock models casually. **Safety:** Option/model changes can conflict with in-progress reservations. Escalate conflicts instead of inventing replacement stock.

Sources: [ProductEditor](../../src/components/admin/ProductEditor.tsx), [variant helpers](../../src/utils/productData.ts), [inventory restoration](../../server/orders/inventory.ts).

### 5.3 Update stock in Inventory

**Purpose:** Change quantities without editing unrelated product details. **Prerequisites:** Approved count, correct SKU and the latest inventory view.

1. Open **Inventory**. Search product name/SKU; narrow by category, stock state, visibility or sorting. **Clear filters** resets the list filters.
2. Select the product card. For shared stock, edit **Available units** or use **-1**/**+1**. For variants, edit the individual rows; the total is calculated. Mobile color groups expand to show their sizes.
3. Check the before/after total and changed rows.
4. Select **Save changes**. The button may include the changed-row count. **Save & next** saves then opens another filtered product when available.
5. **Discard** resets unsaved changes. **Back to inventory** asks about unsaved changes when needed. **Edit full product details** opens the product editor for non-stock work.
6. If stock changed while your page was open, use **Reload latest inventory**. This replaces the draft with the latest saved record; review/reapply the intended adjustment, then save.

**Expected result:** Only inventory fields change after a successful save. **Needs attention** can include a low/zero variant even when total stock remains positive. **Fully out** means the entire product has no available stock.

**Common mistakes:** Overwriting a customer's newly reserved stock with an old count, assuming reload merges unsaved edits, or changing names/prices in a stock-only task. **Safety:** Checkout reserves stock before payment capture. A temporary reduction is not automatically an error to reverse. Never add quantities to compensate for an uncertain order without checking its reservation.

Sources: [InventoryManager](../../src/components/admin/InventoryManager.tsx), [inventory stats](../../src/utils/inventoryData.ts), [saveInventory](../../src/services/cmsRepository.ts), [payment reservations](../../server/payments/service.ts).

<figure class="admin-screenshot" id="s04">
<h3>S04 / Selling-price calculation mode</h3>
<img src="../screenshots/admin/published-v1.2/S04-admin-v1.2.png" alt="S04: Selling-price calculation mode">
<figcaption>Product pricing editor with selling-price mode, optional MRP, discount and computed summary. Discount-driven mode is not pictured. Actual Production screenshot, owner-verified 2026-11-05; exact capture metadata and deployed SHA not independently verified.</figcaption>
</figure>

<figure class="admin-screenshot" id="s05">
<h3>S05 / Product options</h3>
<img src="../screenshots/admin/published-v1.2/S05-admin-v1.2.png" alt="S05: Product options">
<figcaption>Saved size/color controls and the unconfigured variant-inventory section. A configured variant matrix is not pictured. Actual Production screenshot, owner-verified 2026-11-05; exact capture metadata and deployed SHA not independently verified.</figcaption>
</figure>

<figure class="admin-screenshot" id="s06">
<h3>S06 / Shared-stock inventory editor</h3>
<img src="../screenshots/admin/published-v1.2/S06-admin-v1.2.png" alt="S06: Shared-stock inventory editor">
<figcaption>Available units and Save changes, Save &amp; next, Discard and Back to inventory controls. Variant and stale-version views are not pictured. Actual Production screenshot, owner-verified 2026-11-05; exact capture metadata and deployed SHA not independently verified.</figcaption>
</figure>

## 6. Images

**Purpose:** Upload relevant product, banner or About images and save their references. **Prerequisites:** Rights to the image, the correct record, approved file and admin upload access.

1. Open the relevant editor. Select **Upload image** or **Replace image**, depending on whether that control has an existing image.
2. Choose a JPEG, PNG or WebP no larger than 8 MB.
3. Wait for the progress and completion notice. If an error appears, correct the file/access problem and use **Try again** where offered.
4. Review the preview. An image URL that cannot be previewed must be checked or replaced.
5. In Products, the first general image is the primary image; additional uploads append images. **Remove** clears the selected draft reference. Color uploads must show that actual color, not an unrelated product.
6. Finish with **Save product**, **Save banner** or **Save changes**, according to the editor. Reopen/reload to verify persistence.

**Expected result:** Upload completes to Cloudinary, then the saved store record points to the image. These are two different steps. **Common mistakes:** Closing after upload without saving, using a distorted/unrelated image, removing every image, or assuming Remove deletes the file from Cloudinary.

**Safety:** No general Cloudinary asset-library/delete workflow is provided in this admin panel. Asset retention/orphan cleanup belongs to the separately authorized media account owner. Upload failure must not be described as a successful save. Do not upload screenshots containing private customer information.

Sources: [MediaUploader](../../src/components/admin/MediaUploader.tsx), [upload limits/transport](../../src/services/mediaUploadService.ts), [admin signer](../../api/cloudinary/sign.ts), [CMS persistence](../../src/services/cmsRepository.ts).

<figure class="admin-screenshot" id="s08">
<h3>S08 / Media preview and completed upload notice</h3>
<img src="../screenshots/admin/published-v1.2/S08-admin-v1.2.png" alt="S08: Media preview and completed upload notice">
<figcaption>Existing brand-logo preview in a product editor with Replace/Remove controls and a completed-upload notice. This is not a product photograph or proof of a saved product; progress/error states are not pictured. Actual Production screenshot, owner-verified 2026-11-05; exact capture metadata and deployed SHA not independently verified.</figcaption>
</figure>

## 7. Banners and website content

### 7.1 Manual homepage banner

**Purpose:** Show approved homepage artwork and a supported destination. **Prerequisites:** Approved text/images and a verified intended link.

1. Open **Banners**, then **Add banner**, or use **Edit** on an existing card.
2. Enter optional **Title**, **Subtitle**, **CTA text** and **CTA destination**. CTA means the text/button inviting a visitor to act.
3. Enter **Display order**; lower values come earlier among the established ordering rules.
4. Upload or enter **Desktop banner image (1920 x 800)** and optional **Mobile banner image (1080 x 1350, optional)**. These dimensions are editor guidance; verify cropping on both screens. Desktop image is used when mobile is absent.
5. Set **Active**, then select **Save banner**. Check the public slide, text, crop and button destination.
6. For deletion, choose the card's **Delete**, read the confirmation and keep other suitable active banners if the homepage needs them.

**Expected result:** Active manual banners join eligible homepage campaign slides. A visible CTA requires both its text and destination. Current handler supports `/about`, `/contact` and `/sale/{slug}`; other supplied destinations fall back to Shop. It is not a general external-link or arbitrary-category URL button editor. Ask the developer before relying on a new destination type.

**Common mistakes:** Typing an external URL expecting external navigation, duplicating an automatically generated campaign slide, using the wrong mobile crop, or deleting all slides expecting sample artwork to return. **Safety:** The empty Banners screen contains older sample-banner wording, but current HeroBanner does not guarantee those fallback slides when no eligible slides exist. Inspect the actual homepage after changes; do not rely on that message as a restoration promise.

Sources: [BannerEditor/Banners](../../src/components/admin/AdminPortalPage.tsx), [actual CTA and slide behavior](../../src/components/home/HeroBanner.tsx), [public banner loading](../../src/services/cmsRepository.ts).

### 7.2 Website text and About Us

**Purpose:** Maintain approved store descriptions. **Prerequisites:** Owner-approved wording and accurate business/product claims.

1. Open **Website Content** to edit **Homepage eyebrow**, **Collection heading**, **Collection description**, **New arrivals heading**, **New arrivals description** and **Footer description**.
2. Choose **Save changes**, then check the relevant homepage/discovery/footer text.
3. Open **About Us** for **Business name**, **Heading**, **Introduction**, **Brand story**, **Philosophy**, **Additional information** and optional **About image URL**/upload.
4. Save using **Save changes** and inspect the About page.

**Expected result:** Saved CMS content appears where the current components consume it. **Common mistakes:** Assuming this is an editor for every policy page, every logo or all source-controlled branding. Newsletter delivery is not enabled by changing footer/homepage copy. **Safety:** Do not invent certifications, testimonials, delivery promises or legal terms; route broader branding/policy changes to the owner and developer.

Sources: [content/About editors](../../src/components/admin/AdminPortalPage.tsx), [CMS schema](../../src/services/cmsRepository.ts), [homepage](../../src/components/home/StorefrontHomePage.tsx), [About page](../../src/components/pages/AboutArtisansPage.tsx).

### 7.3 Contact information

**Purpose:** Keep customer contact details correct. **Prerequisites:** Verified public phone/email/address/links/hours.

1. Open **Contact Information**.
2. Edit **Business name**, **Phone**, **Email**, **Address (one line per row)**, **Google Maps URL**, **WhatsApp URL** and **Business hours** as applicable.
3. Check the complete map/WhatsApp destinations privately before publication. The form expects valid email and an HTTPS Maps URL.
4. Choose **Save contact information**, then inspect the public contact page and applicable links.

**Expected result:** Saved CMS contact fields update their consumers. **Common mistakes:** Entering internal staff contact details, a raw phone number instead of a URL field, or assuming every hardcoded brand reference changed. **Safety:** Public contact fields are public information. Changes to source-controlled brand/SEO/legal details require developer review rather than assuming this editor covers them.

Sources: [ContactEditor](../../src/components/admin/AdminPortalPage.tsx), [contact page](../../src/components/pages/ContactConciergePage.tsx), [brand constants](../../src/config/brand.tsx), [SEO config](../../src/config/seo.ts).

<figure class="admin-screenshot" id="s09">
<h3>S09 / Banner management</h3>
<img src="../screenshots/admin/published-v1.2/S09-admin-v1.2.png" alt="S09: Banner management">
<figcaption>Banner list with desktop/mobile thumbnails and Edit/Delete controls. Banner editor fields and storefront slides are not pictured. Actual Production screenshot, owner-verified 2026-11-05; exact capture metadata and deployed SHA not independently verified.</figcaption>
</figure>

<figure class="admin-screenshot" id="s10">
<h3>S10 / Storefront copy editor</h3>
<img src="../screenshots/admin/published-v1.2/S10-admin-v1.2.png" alt="S10: Storefront copy editor">
<figcaption>Website Content text fields. Lower save controls, About and Contact editors are not pictured. Actual Production screenshot, owner-verified 2026-11-05; exact capture metadata and deployed SHA not independently verified.</figcaption>
</figure>

## 8. Sale campaigns

### 8.1 Prepare a draft

**Purpose:** Group/promote products without replacing their permanent catalog prices. **Prerequisites:** Approved offers, products, image rights, intended dates and prices.

1. Open **Marketing / Sale Campaigns**, then **Create campaign**.
2. Enter **Campaign name**, **Unique URL slug**, **Description**, **Desktop banner URL** and optional **Mobile banner URL** or use their upload controls.
3. Use lowercase letters, numbers and single hyphens in the slug. It forms `/sale/{slug}`; choose it carefully before distributing links.
4. Enter **CTA text**, **Display order**, **Start (Asia/Kolkata)** and **End (Asia/Kolkata)**. These are IST dates/times, not automatically your computer's local timezone.
5. Select the appropriate **Pricing mode**:

| Mode | Effect |
|---|---|
| Collection only | Groups products at their regular selling price; no campaign reduction |
| Percentage off regular selling price | Enter **Campaign discount %**; reduction uses regular selling price, not MRP |
| Fixed price per selected product | Enter each selected product's **Fixed sale price (INR)**, positive and no higher than its regular price |

6. For collection/percentage modes, select categories and/or individual products. Selected categories also include future eligible published products in those categories. Fixed pricing requires individual product assignments, not category selections.
7. Use **Search name or SKU**, **All categories**, **Selected only** and **Show more products** to review the selection. Remove unintended items.
8. Choose whether **Homepage banner** and **Featured campaign** apply.
9. Select **Save draft** and wait for confirmation. Saving assignments can involve several requests; if interrupted, reopen and verify the actual persisted selection before publishing.

**Expected result:** A saved draft exists but is not public. **Common mistakes:** Confusing discount from selling price with discount from MRP, assuming a checkbox means permanent product price changed, leaving a selected fixed-price item without an amount, or mixing timezones. **Safety:** Agree the offer and dates before publishing; avoid overlapping manual reductions without understanding the final checkout price.

Sources: [SaleCampaignManager](../../src/components/admin/SaleCampaignManager.tsx), [campaign validation/pricing](../../src/utils/saleCampaigns.ts), [server mutations](../../server/sales/campaigns.ts).

### 8.2 Preview and publish

**Purpose:** Review the offer before it becomes available. **Prerequisites:** Valid draft, eligible products and approved launch.

1. Use **Preview campaign**. It simulates this campaign alone regardless of the schedule, shows the matching count and previews up to the first 24 products.
2. Review the image, wording, products and calculated prices. **Hide preview** closes the preview area; it does not pause a campaign.
3. Select **Save and publish** to save the current form/assignments and publish, or **Publish** on the saved campaign row.
4. Verify the resulting status. A published future campaign is **scheduled**, not currently active. Check the public sale link and homepage within its valid time window.
5. The UI says storefront updates occur within about 30 seconds; actual hosted delivery is not verified here. Checkout always rechecks server eligibility.

**Expected result:** Campaign becomes publicly eligible only when published and within its start/end window. **Common mistakes:** Treating preview as publication, assuming a future schedule is active now, or expecting preview to show combined live offers. **Safety:** Among overlapping campaign offers, the lowest valid eligible price wins; campaign offers do not stack with one another. Coupon rules are a separate checkout calculation. Check actual final eligibility in an approved test environment without LIVE transactions.

Sources: [campaign UI](../../src/components/admin/SaleCampaignManager.tsx), [public eligibility](../../server/sales/campaigns.ts), [price resolution](../../src/utils/saleCampaigns.ts), [client refresh](../../src/hooks/useCampaignCatalog.ts), [trusted checkout](../../server/payments/checkout.ts).

### 8.3 Change, pause, end or archive

**Purpose:** Stop/edit an offer without silently changing an active published campaign. **Prerequisites:** Approved change and correct campaign.

1. Use **Edit / preview** to open the saved record. A published form is read-only.
2. Use **Pause** on the row or **Pause campaign** in the editor before editing a published campaign.
3. Edit, **Save draft**, preview and republish as appropriate. Recheck dates and membership.
4. Use **End** to mark ended, or **Archive** to archive the campaign. These are explicit status changes; they do not delete historical purchased prices.
5. If a revision/conflict error occurs, reopen the latest record and reconcile another operator's changes rather than overwriting them.

**Expected result:** Public eligibility follows current status/time. **Common mistakes:** Closing the editor expecting unsaved changes to persist, changing a distributed slug casually, or creating a duplicate manual banner. **Safety:** Preserve previous customer order snapshots and promotional evidence; never promise a general Undo campaign operation not shown in this UI.

Sources: [campaign controls](../../src/components/admin/SaleCampaignManager.tsx), [revision/publication service](../../server/sales/campaigns.ts).

<figure class="admin-screenshot" id="s11">
<h3>S11 / Sale campaign management</h3>
<img src="../screenshots/admin/published-v1.2/S11-admin-v1.2.png" alt="S11: Sale campaign management">
<figcaption>Paused/archived campaign rows and available actions. Draft membership, opened preview and scheduled/active rows are not pictured. Actual Production screenshot, owner-verified 2026-11-05; exact capture metadata and deployed SHA not independently verified.</figcaption>
</figure>

## 9. Coupons

**Purpose:** Explain the supported coupon capability without inventing management screens. **Prerequisites:** An owner-approved promotion and developer support for any coupon-record change.

The current admin navigation has **no Coupons menu and no coupon creation/editing form**. The application has coupon records, permission checks, client apply/remove controls and trusted checkout validation, but those do not create an owner-facing management screen.

1. Send the developer an approved specification through the normal change process: intended code, fixed/percentage amount, minimum merchandise subtotal, maximum discount if applicable, expiry and active period.
2. Ask for controlled provisioning and isolated validation. Do not edit live database records yourself using instructions guessed from another platform.
3. Have the developer confirm the saved active record and expiry are valid for trusted checkout before advertising it.
4. For a customer complaint, record the public code and the displayed error privately, then ask the developer to check eligibility. Do not remove payment safeguards because the cart initially displayed a reduction.

**Expected result:** Only an actually configured, server-eligible coupon is accepted at checkout. **Common mistakes:** Looking for an invented Add coupon button, assuming a campaign automatically creates a coupon, or treating an optimistic toast/client total as final server acceptance. **Safety:** Coupon management UI is a documented gap, not a completed feature. Do not include real customer carts or credentials in support messages.

Sources: [actual admin menu](../../src/components/admin/AdminPortalPage.tsx), [coupon methods](../../src/context/StoreContext.tsx), [coupon persistence](../../src/services/commerceRepository.ts), [server coupon checks](../../server/payments/checkout.ts), [cart apply/remove UI](../../src/components/cart/CartDrawer.tsx).

## 10. Customers and enquiries

### 10.1 View customers

**Purpose:** Find recorded customer names and email addresses. **Prerequisites:** Authorized access and a legitimate store-support reason.

1. Open **Customers**.
2. Review the names/emails shown. Empty or unnamed profiles may appear.
3. If account correction, deletion, password reset administration or an export is required, contact the developer through the approved process.

**Expected result:** A read-only list, not a full CRM. **Common mistakes:** Looking for unsupported edit/delete/export/impersonation controls, or treating the list as consent to send promotions. **Safety:** Do not copy customer details into public screenshots or personal spreadsheets. Staff/customer-data retention and lawful use are `PENDING OWNER VERIFICATION`.

Sources: [Customers view](../../src/components/admin/AdminPortalPage.tsx), [snapshot loading](../../src/services/cmsRepository.ts).

### 10.2 Review and reply to an enquiry

**Purpose:** Track customer messages and respond using an external communication app. **Prerequisites:** Authorized support staff, approved reply channel and privacy-safe handling.

1. Open **Customer Enquiries**.
2. Use **Search customer name or email** and the **Status** filter: All, New, Read or Replied.
3. Select **View** on the correct enquiry.
4. Read the details and use **Mark as read** when appropriate.
5. Select **Reply via email** to open your configured mail app. **Reply via WhatsApp** is offered when a usable phone number is available. Review recipient and prefilled text, then send in the external app if authorized.
6. Only after handling the response, use **Mark as replied** to record that staff action.
7. To remove an enquiry under the approved retention policy, use **Delete** and confirm the irreversible deletion.

**Expected result:** Status changes persist; reply links prepare an external conversation. Clicking a reply link or Mark as replied does not prove the message was sent or delivered.

**Common mistakes:** Marking replied before sending, assuming the website sends mail in the background, or deleting a message to hide an unresolved request. **Safety:** Deletion cannot be undone through this UI. Prefilled reply links carry message/contact content into an external app; check recipient and disclosure before sending. If loading fails, use **Try again** after checking access/connection.

Sources: [CustomerEnquiriesPanel](../../src/components/admin/CustomerEnquiriesPanel.tsx), [enquiry repository](../../src/services/contactMessageRepository.ts), [WhatsApp URL helper](../../src/utils/whatsapp.ts).

<figure class="admin-screenshot" id="s12">
<h3>S12 / Customer enquiries</h3>
<img src="../screenshots/admin/published-v1.2/S12-admin-v1.2.png" alt="S12: Customer enquiries">
<figcaption>Enquiry search, status filter and View controls. Identity, message text and timestamps are redacted; Customers and enquiry-detail views are not pictured. Actual Production screenshot, owner-verified 2026-11-05; exact capture metadata and deployed SHA not independently verified.</figcaption>
</figure>

## 11. Orders and fulfilment

### 11.1 Find and inspect an order

**Purpose:** Establish the correct customer/order and payment status before work. **Prerequisites:** Approved operational access and a loaded order list.

1. Open **Orders** and use **Search order, customer or status**.
2. Use the payment filter: **All payments**, **Paid**, **Unpaid**, **Awaiting verification**, **Failed**, **Expired**, **Refunds**, **Manual review**, **Cancellation requests**, **Recorded cancellations** or **Historical COD**.
3. Expand the matching order row. Check order number, customer, products/options/quantities, delivery details, merchandise/tailoring/discount/charges and total.
4. Read the displayed payment status and any fulfilment hold/cancellation/refund notice before changing the order.

**Expected result:** You inspect the intended record and understand whether it is safe to fulfil. **Common mistakes:** Treating order existence or a closed checkout window as proof of payment/cancellation. New purchases are Razorpay-only; Historical COD is for older records, not an option to create new COD orders.

**Safety:** Authorization is not captured payment. This source observes capture evidence but does not call a capture API; merchant capture configuration requires owner/developer confirmation. Never mark an order paid manually or ship because a customer screenshot shows payment success.

Sources: [AdminOrders](../../src/components/admin/AdminOrders.tsx), [order filters/CSV](../../src/utils/orderReporting.ts), [payment evidence](../../src/utils/paymentState.ts), [provider transport](../../server/payments/provider.ts), [disabled new COD endpoint](../../api/orders/create.ts).

### 11.2 Update fulfilment

**Purpose:** Record actual store progress. **Prerequisites:** The correct order, actual completed operational step and enabled fulfilment controls.

1. Expand the order and confirm no payment/inventory/cancellation hold blocks it.
2. Use **Fulfilment status**. This UI offers **Order Placed**, **Confirmed**, **Processing**, **Ready for Dispatch**, **Dispatched** and **Delivered**.
3. Select the truthful status, then **Save status** once. Wait for the result and recheck the order/timeline.
4. An existing tracking number is displayed as **Tracking:**. This screen has no tracking-number entry field, courier booking button or general edit-payment control. Ask the developer about an approved tracking update workflow; do not invent one from backend capabilities.

**Expected result:** A permitted status change is saved; blocked controls remain disabled until the underlying issue is resolved. Other status names may exist in historical data/backend types without being choices in this selector.

**Common mistakes:** Jumping to Delivered before delivery, trying to cancel with this selector, or treating disabled controls as a reason to edit Firestore directly. **Safety:** Cancellation requests require separate review. Changing status cannot move money, book a shipment or guarantee customer notification. Production staff responsibilities and courier arrangements are `PENDING OWNER VERIFICATION`.

Sources: [actual status selector](../../src/components/admin/AdminOrders.tsx), [trusted fulfilment checks](../../server/orders/fulfil.ts), [update client](../../src/services/commerceRepository.ts).

### 11.3 Export visible orders

**Purpose:** Download the current filtered snapshot. **Prerequisites:** Approved need for a customer-data export and a secure destination.

1. Apply search/filter in **Orders**.
2. Check which records are visible, then select **Export visible orders**.
3. Store the downloaded `ab-orders.csv` only in the approved location and inspect the scope before sharing.

**Expected result:** CSV of the visible snapshot with order, customer, payment, fulfilment, order total and refunded INR columns. It is not a full database backup or bank settlement export. **Common mistakes:** Assuming the button exports every record regardless of filters or contains complete tax/shipping/accounting detail. **Safety:** It includes customer names; use the owner's access/retention policy. Do not attach it to this documentation.

Sources: [export control](../../src/components/admin/AdminOrders.tsx), [CSV columns](../../src/utils/orderReporting.ts).

<figure class="admin-screenshot" id="s13">
<h3>S13 / Orders list and payment filter</h3>
<img src="../screenshots/admin/published-v1.2/S13-admin-v1.2.png" alt="S13: Orders list and payment filter">
<figcaption>Collapsed order rows, search, payment filter and Export visible orders. Customer/order details and amounts are redacted. Expanded fulfilment options are not pictured; no export was run. Actual Production screenshot, owner-verified 2026-11-05; exact capture metadata and deployed SHA not independently verified.</figcaption>
</figure>

## 12. Cancellation requests

**Purpose:** Decide an eligible customer request without confusing cancellation with refund completion. **Prerequisites:** Correct order, authorized decision-maker and an existing cancellation request. No Create cancellation button is provided in this admin panel.

1. In **Orders**, filter **Cancellation requests**, then expand the order.
2. Read the request reason and status. Customer requests are limited to Order Placed/Confirmed and must not have previously advanced beyond those stages in the timeline.
3. Select **Check payment and eligible refund** and wait for current provider-backed information.
4. Review the displayed captured-payment reference and eligible refund amount. Enter a **Decision note**; a nonblank note is required by the UI to reject.
5. If authorized and the quote is available, choose **Approve cancellation**. To decline, enter the explanation and choose **Reject request**.
6. Recheck the durable outcome and audit. If approved, the order is cancelled and eligible ledger-backed stock restoration/release is recorded; any inventory manual-review notice needs staff/developer attention.

**Expected result:** Request becomes approved/rejected. Approval does **not** initiate a refund. Follow chapter 13 separately when funds are due.

**Common mistakes:** Promising immediate refund on approval, using checkout dismissal as a cancellation request, or adjusting stock again after automatic restoration. **Safety:** The quote can change as late payment evidence arrives; a rejected stale quote is a protection, not a reason to bypass review. Do not rewind fulfilment/timeline to manufacture cancellation eligibility.

Sources: [AdminCancellationPanel](../../src/components/admin/AdminCancellationPanel.tsx), [policy](../../src/utils/cancellationPolicy.ts), [server decision/restore](../../server/orders/cancellation.ts), [display messages](../../src/components/common/CancellationStatus.tsx).

<figure class="admin-screenshot" id="s14">
<h3>S14 / Approved cancellation outcome</h3>
<img src="../screenshots/admin/published-v1.2/S14-admin-v1.2.png" alt="S14: Approved cancellation outcome">
<figcaption>Existing Cancellation approved and PROCESSED display. Customer/order/item/refund details, sensitive free text and audit entries are redacted. Decision/quote controls are not pictured. The image does not certify provider settlement or bank credit. Actual Production screenshot, owner-verified 2026-11-05; exact capture metadata and deployed SHA not independently verified.</figcaption>
</figure>

## 13. Refund settings and processing

### 13.1 Enable or disable new refund execution

**Purpose:** Control whether individually reviewed refunds may be initiated. **Prerequisites:** Explicit financial-policy authorization and the correct environment. The label **LIVE Refund Execution** is present in the component; the label alone does not verify which environment you opened.

1. Open **Settings**, then find **Payment & Refund Settings**.
2. Read the **LIVE Refund Execution** status and last-updated information. **Settings audit history** expands recent control changes when present.
3. Use **Refresh** to reload trusted settings if needed. If the code-level lock message appears, contact the developer; do not try to remove it in the browser.
4. To enable, use the switch and read **Enable LIVE refund execution?**. Choose **Enable refund execution** only when authorized; **Cancel** leaves it off.
5. To stop new initiations, use the switch while on or **Disable refund execution**. Wait for confirmation.

**Expected result:** Setting changes persist with revision/history. Enabling does not refund a batch or revive old approvals. Disabling prevents new sends but cannot recall a refund already submitted to Razorpay; existing processing may finish.

**Common mistakes:** Turning it on to clear an error without financial approval, assuming ON sends all pending refunds, or assuming OFF reverses money already sent. **Safety:** Current code permits an admin toggle, but effective status also depends on saved admin settings and the deployed code. Production enablement remains `PENDING OWNER VERIFICATION` until checked through an authorized process.

Sources: [AdminRefundSettings](../../src/components/admin/AdminRefundSettings.tsx), [confirmation dialog](../../src/components/admin/RefundConfirmationDialog.tsx), [persisted controls](../../server/orders/refundSettings.ts), [code gate](../../server/orders/refundPolicy.ts).

### 13.2 Review an approved cancellation refund

**Purpose:** Obtain current evidence before deciding to send funds. **Prerequisites:** Approved cancellation, authorized finance operator and correct order.

1. Open the approved cancelled order under **Orders**.
2. Select **Review / synchronize approved refund**.
3. Read the trusted refund status, amount/currency, captured-payment reference, original approval and any existing refund reference.
4. If execution is OFF, locked, already recorded, expired or under manual review, stop and follow the displayed notice. Do not change timestamps, keys or order amounts to make the action available.

**Expected result:** Current state is synchronized/reviewed without initiating a new refund. Review is not a harmless passive screenshot operation: it can update audit/evidence records, although it does not send new funds.

**Common mistakes:** Assuming the review button is the refund-send button, assuming an existing processed refund can be refunded again, or treating a displayed amount as an editable partial-refund field. **Safety:** This workflow refunds the full verified remaining eligible amount. No arbitrary custom partial-amount entry control is provided here.

Sources: [AdminRefundActions](../../src/components/admin/AdminRefundActions.tsx), [review service](../../server/orders/cancellation.ts), [refund client](../../src/services/refundManagementClient.ts).

### 13.3 Initiate the specific refund

**Purpose:** Send an authorized refund for one approved cancellation. **Prerequisites:** Effective refund execution enabled, a valid eligible approval, current evidence and the owner's financial authorization.

1. On that approved order, select **Refund Now** with the displayed INR amount if available. This obtains a fresh review and only opens confirmation when eligible.
2. In the **Refund [amount]?** dialog, carefully check order, captured payment and verified INR refund amount.
3. Choose **Confirm refund now** only if you intend this financial operation. Otherwise choose **Cancel**.
4. Wait. Do not double-click, start a second refund in Razorpay or switch accounts mid-operation.
5. Read the returned state and recheck the order. A failed/unknown response is not proof that no funds were sent.

**Expected result:** The backend revalidates gates, provider evidence and a fresh five-minute review bound to the reviewing admin/order/amount/settings. Eligible transport records a provider refund or an uncertainty/review state. Original approvals older than 24 hours or with invalid timing need manual review; the UI does not renew their timestamps.

**Common mistakes:** Reusing a stale confirmation, changing the global switch expecting an old approval to refresh, or retrying with a different refund simply because a network request timed out. **Safety:** A request accepted by Razorpay is not proof of completed bank credit. A pending/unknown case must be investigated before any further send. Small remaining balances below the provider minimum are held for review, not rounded up.

Sources: [confirmation controls](../../src/components/admin/AdminRefundActions.tsx), [five-minute review and execution](../../server/orders/cancellation.ts), [provider safeguards](../../server/payments/provider.ts).

### 13.4 Interpret the result

| Displayed state | Operator meaning and next action |
|---|---|
| AWAITING ENABLEMENT / APPROVED | Prepared decision, not proof that money was sent; use the individual review workflow |
| INITIATING | Initiation is being checked; wait and inspect current status |
| UNKNOWN | Outcome uncertain; synchronization does not resend. Escalate before a fresh authorized retry |
| PENDING | Provider refund processing; do not promise completed bank credit |
| PROCESSED | Razorpay reports processing complete; bank-credit timing may vary |
| FAILED | Provider reports failure; store review required, no blind new refund |
| MANUAL REVIEW | Mapping/timestamps/evidence/remaining-balance issue; contact the responsible developer/finance owner |
| NOT REQUIRED | No captured refundable amount at approval; contact the store/developer if payment arrives later |

Webhooks and scheduled reconciliation observe status; they never automatically initiate or retry a refund. The legacy retry action is not an owner-facing bypass. Receiving money, approving cancellation, sending a refund and bank credit are separate events. Source: [status wording](../../src/components/common/CancellationStatus.tsx), [refund UI](../../src/components/admin/AdminRefundActions.tsx), [recovery](../../server/orders/cancellation.ts), [scheduler](../../api/payments/reconcile.ts).

<figure class="admin-screenshot" id="s15">
<h3>S15 / Refund awaiting enablement</h3>
<img src="../screenshots/admin/published-v1.2/S15-admin-v1.2.png" alt="S15: Refund awaiting enablement">
<figcaption>Existing AWAITING ENABLEMENT notice and disabled Refund Now control. Customer/order/item details, amounts, free text and audit entries are redacted. Settings/history and confirmation dialogs are not pictured; no refund was performed for publication. Actual Production screenshot, owner-verified 2026-11-05; exact capture metadata and deployed SHA not independently verified.</figcaption>
</figure>

## 14. Store settings

### 14.1 Inventory alert threshold

**Purpose:** Set when stock needs attention. **Prerequisites:** An approved alert threshold.

1. Open **Settings** and locate **Inventory settings**.
2. Enter **Low-stock threshold**, a whole number of at least 1.
3. Select **Save settings**, then check inventory alerts.

**Expected result:** Alert calculations use the saved threshold. Variant-level zero/low stock can cause attention even when a product total is positive. **Common mistakes:** Expecting this to replenish stock or prevent every sale at the threshold. **Safety:** This is an alert control, not automatic purchasing or a stock correction. Sources: [SettingsEditor](../../src/components/admin/AdminPortalPage.tsx), [inventory calculations](../../src/utils/inventoryData.ts).

### 14.2 Checkout charges

**Purpose:** Maintain approved charge names and amounts. **Prerequisites:** Owner-approved pricing/tax policy; legal/tax correctness is `PENDING OWNER VERIFICATION`, not established by a text label.

1. In **Settings**, find **Checkout charges**, then **+ Add charge** if needed.
2. Enter the charge name, choose **Fixed INR** or **Percentage**, and enter a nonnegative value. Percentages cannot exceed 100.
3. Set **Enabled** only for a charge that should apply. **Remove** removes a draft row.
4. Review all rows and the threshold, then choose **Save settings**. This button saves inventory threshold and charges together, separately from the refund switch above.
5. In an approved test environment, inspect the displayed total before advertising the revised pricing. Do not run a LIVE transaction as a check.

**Expected result:** Enabled charges apply under trusted checkout calculation. Percentage charges use merchandise subtotal after coupon discount; tailoring and other charges are excluded. Existing order snapshots keep their purchased charges.

**Common mistakes:** Putting an INR amount in a percentage row, adding duplicate charges, assuming changing a row edits past orders, or treating a charge called Tax as proof of tax compliance. **Safety:** Charges affect customer amounts. Coordinate with staff before changing active pricing.

Sources: [SettingsEditor](../../src/components/admin/AdminPortalPage.tsx), [charge normalization](../../src/utils/checkoutTotals.ts), [server totals](../../server/payments/checkout.ts).

<figure class="admin-screenshot" id="s16">
<h3>S16 / Store inventory and checkout settings</h3>
<img src="../screenshots/admin/published-v1.2/S16-admin-v1.2.png" alt="S16: Store inventory and checkout settings">
<figcaption>Low-stock threshold and checkout-charge controls, with the adjacent refund settings panel. The staff UID is redacted. The displayed refund setting is historical image evidence, not verified current Production configuration. Actual Production screenshot, owner-verified 2026-11-05; exact capture metadata and deployed SHA not independently verified.</figcaption>
</figure>

## 15. Common errors

| Problem | What to do | Do not do |
|---|---|---|
| Login works but admin does not open | Confirm approved admin account/environment; Logout/sign in after access change; ask developer | Register another account expecting admin rights |
| Data load/access failure | Check connection and shown Retry/Try again; report safe error/time | Share tokens or assume empty data means deleted records |
| Duplicate SKU/category or validation message | Correct the intended unique identity/required fields | Force duplicate records through database edits |
| Inventory changed while editing | Reload latest inventory, review and reapply intended count | Overwrite with stale stock or add units to cancel a reservation |
| Image upload/preview failure | Use allowed type/size, correct target and Try again after diagnosis | Treat an upload notice as saved catalog data |
| Campaign conflict or unpublished result | Reopen latest campaign, check dates/status/product selection | Assume private preview means public or bypass revision checks |
| Payment awaiting verification/Manual review | Hold fulfilment and seek trusted evidence | Mark PAID from customer screenshot or modal closure |
| Cancellation decision rejected | Recheck latest stage/timeline/quote with developer | Rewind fulfilment to manufacture eligibility |
| Refund OFF/locked | Ask approved financial owner/developer | Enable refunds merely to clear the notice |
| Refund review expired/settings changed | Obtain a new eligible review and verify amount | Reuse old confirmation or edit approval timestamps |
| Refund timeout/UNKNOWN | Observe and escalate before another send | Start a different provider refund blindly |
| Tracking/customer/coupon control missing | Use documented limitations and approved developer process | Follow instructions for a different e-commerce platform |

Report the exact message, environment, approximate time and safe product/order reference through the approved private support channel. Never include credentials or full customer/address payloads in a public issue. Technical escalation: [Developer Operations troubleshooting](DEVELOPER-OPERATIONS.md#8-troubleshooting).

## 16. Daily and weekly maintenance

These are recommended operating routines for owner approval, not automatic jobs implemented by the website. Pavan is responsible for future maintenance and technical support (owner-confirmed). Store-operation staff, schedule and escalation contact details remain `PENDING OWNER VERIFICATION`. Backup and recovery responsibility is **Not yet decided**.

### 16.1 Daily review

**Purpose:** Identify work needing attention. **Prerequisites:** Authorized operator and agreement on the live/test environment.

1. Review Dashboard payment verification/manual-review/refund and stock alerts.
2. Inspect new paid orders before fulfilment; keep pending or review-required orders on hold.
3. Review cancellation requests and escalate financial decisions to authorized staff.
4. Review New enquiries; reply through the approved external channel and update status accurately.
5. Check today’s campaign schedule, homepage collections/banner links and visible prices without submitting payment.
6. Update only confirmed stock counts and actual fulfilment progress; Logout when finished.

**Expected result:** Work is assigned and exceptions are escalated. **Common mistakes:** Clearing a warning by changing financial settings, treating a dashboard total as a bank reconciliation, or marking replied/delivered before the action. **Safety:** Routine review does not authorize new refunds or data deletion.

### 16.2 Weekly review

**Purpose:** Keep catalog, access and operations accurate. **Prerequisites:** Approved staff/developer responsibilities and retention policy.

1. Reconcile selected physical stock with saved variants; investigate reservations rather than overwriting them.
2. Review stale/expired campaigns, hidden products, category ordering and broken/missing images.
3. Confirm contact details, hours, public claims and charge settings with the owner.
4. Have the designated developer verify scheduler/webhook health and outstanding uncertain payment/refund cases through an authorized process.
5. Have service owners verify backups, billing/renewals, access changes and upcoming incidents under the handover checklist.
6. Store approved exports securely and delete only under the agreed retention procedure. Log important changes through the owner's chosen method; the website does not provide a universal audit log for every CMS edit.

**Expected result:** Owners know what remains unresolved. **Common mistakes:** Assuming backups/renewals exist because the website works. **Safety:** Do not delete Cloudinary assets, customer records or financial ledgers as routine cleanup without a separate approved procedure.

## 17. Screenshot index and evidence limits

The revised requirement is **one representative image per entry**, not complete visual coverage of every workflow. All 16 entries are illustrated in the subject chapters. Captions identify views not supplied. No mock UI, invented data, mobile view or financial confirmation was generated. Opaque dark blocks denote redacted source pixels, not application UI. The untouched originals must not be included in the distribution package because six contain private information.

All publication images are 1920 x 1080 RGB PNGs. In the PDF, each is a full-page A3 landscape illustration to retain control-label readability; zoom or print at native size. All sixteen images are owner-verified as actual Production captures. Exact capture date/time, URL, CSS viewport/DPR, operator, deployed SHA and asset rights remain `PENDING OWNER VERIFICATION`. A test-labelled product or displayed stored status does not prove non-Production isolation or bank settlement.

| ID | Representative image | Subject chapter | Privacy treatment |
|---|---|---|---|
| [S01](#s01) | Protected admin access | 1 | No sensitive fields visibly identified |
| [S02](#s02) | Dashboard and navigation | 2 | Opaque redactions; see caption |
| [S03](#s03) | Products table | 3 | No sensitive fields visibly identified |
| [S04](#s04) | Selling-price calculation mode | 5 | No sensitive fields visibly identified |
| [S05](#s05) | Product options | 5 | No sensitive fields visibly identified |
| [S06](#s06) | Shared-stock inventory editor | 5 | No sensitive fields visibly identified |
| [S07](#s07) | Category management | 4 | No sensitive fields visibly identified |
| [S08](#s08) | Media preview and completed upload notice | 6 | No sensitive fields visibly identified |
| [S09](#s09) | Banner management | 7 | No sensitive fields visibly identified |
| [S10](#s10) | Storefront copy editor | 7 | No sensitive fields visibly identified |
| [S11](#s11) | Sale campaign management | 8 | No sensitive fields visibly identified |
| [S12](#s12) | Customer enquiries | 10 | Opaque redactions; see caption |
| [S13](#s13) | Orders list and payment filter | 11 | Opaque redactions; see caption |
| [S14](#s14) | Approved cancellation outcome | 12 | Opaque redactions; see caption |
| [S15](#s15) | Refund awaiting enablement | 13 | Opaque redactions; see caption |
| [S16](#s16) | Store inventory and checkout settings | 14 | Opaque redactions; see caption |

This illustrated edition does not certify current hosted behavior or a completed operator walkthrough. No live admin navigation, upload, settings write, export, payment or refund was performed during publication. Additional procedural subviews remain optional future evidence, not fabricated completion claims.

## 18. Verification and remaining limits

The guide was checked against the linked source and the two technical manuals at the stated baseline. The current menus, field labels and decision controls are distinguished from backend-only capability. In particular: no coupon management screen, read-only Customers list, no tracking input in AdminOrders, no generic external banner-link handler, no blanket archive restore control and no automatic enquiry delivery claim are invented.

New checkout is Razorpay-only; historical COD remains labelled. Authorization is not capture. Cancellation approval is not a refund. Refund enablement is not batch execution; synchronization is not a resend. Current merchant capture policy, deployed gates, bank-credit timing and staff financial authority are `PENDING OWNER VERIFICATION`.

Local validation on 2026-11-04 checked 105 control-label references, 209 repository-relative links and 38 heading links across the two Phase 3 manuals, with no failures. Credential-pattern screening passed; this is a targeted check, not a guarantee of exhaustive secret detection. Existing documents, tracked files and the pre-existing staging state were preserved. The isolated existing refund UI/client tests passed: 7 tests, 0 failures, using `node --import tsx --test scripts/refund-management-ui.test.mjs scripts/refund-management-client.test.mjs`. This does not establish deployed financial behavior.

Source inspection is not a completed operator usability walkthrough or a hosted functional test. No live financial action, admin session, data mutation, app-code change is performed for this guide. Version 1.2 adds 16 representative images and preserves unresolved owner confirmations. The earlier multi-view capture plan remains historical; the revised one-image-per-entry requirement is complete, while absent procedural states remain explicitly identified in captions. Use the companion [Service Ownership Handover](SERVICE-OWNERSHIP-HANDOVER.md) to resolve infrastructure and responsibility gaps before sign-off.
