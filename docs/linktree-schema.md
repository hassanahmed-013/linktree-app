				Profiles:

id UUID PK
user_id UUID FK -> auth.users.id

username
display_name
bio

avatar_id FK -> media.id

theme_id FK -> themes.id

button_style_id FK -> button_styles.id

status_id FK -> profile_status.id

role_id FK -> roles.id

subscription_id FK -> subscriptions.id

is_verified

created_at
updated_at


				links:

id

profile_id FK

title

url

link_type_id FK

category_id FK

icon_id FK

thumbnail_id FK

position

is_active

is_featured

open_new_tab

schedule_start

schedule_end

expires_at

created_at

updated_at



				social_profiles:

id

profile_id

platform_id

username

url

position

platforms:

id

name

slug

icon

brand_color

is_enabled

				themes:

id

name

slug

description

preview_image

background_color

text_color

button_bg

button_text

button_border

font

border_radius

shadow

animation

glass_effect

neon_effect

premium

created_at

then: profiles.theme_id

					media:

media

id

owner_id

file_name

storage_path

mime

width

height

size

created_at

Everything references media. -> 
profiles.avatar_id

links.thumbnail_id

themes.preview_image

					analytics_events:

id

profile_id

link_id

visitor_id

country_id

browser_id

device_id

referrer_id

event_type_id

ip_hash

created_at

						visitor:

id

hash

first_seen

last_seen

						countries:

id

iso

name

browsers:

name

						devices:

name 

						referrers:

domain

						event_types:

name

						subscriptions:

id

profile_id

plan_id

status

stripe_customer

stripe_subscription

starts_at

expires_at

cancel_at

created_at

						plans:

id

name

monthly_price

yearly_price

max_links

analytics

custom_domain

premium_templates

remove_branding

api_access

priority_support

						custom_domains:

id

profile_id

domain

verified

ssl_enabled

created_at

						reports:

id

profile_id

reported_by

reason_id

details

status

created_at

						report_reasons:

name

roles:

name (eg. admin super admin , moderator)

						profile_status:

name

						button_styles:

id

name

radius

shadow

border

animation

						link_types:

id

name

icon


						link_categories:

name

						profile_blocks:

Instead of hardcoding everything.

id

profile_id

block_type_id

position

settings JSONB

enabled

						block_types:

name

						QR Codes:

qr_codes

id

profile_id

link_id

image_id

created_at

						Notifications:

notifications

id

user_id

title

message

read

created_at

						Audit Logs:

audit_logs

id

user_id

action

table_name

record_id

old_data

new_data

created_at

						API Keys:

api_keys

id

profile_id

key

secret

last_used

created_at

						presets:

link_presets

id

name

icon_id

default_url

category_id

api_rate_limit:

api_rate_limits
---------------
id UUID PK

user_id UUID FK -> auth.users.id NULL
profile_id UUID FK -> profiles.id NULL
api_key_id UUID FK -> api_keys.id NULL

bucket_key TEXT
endpoint TEXT

window_start TIMESTAMPTZ
window_end TIMESTAMPTZ

hit_count INT

created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ

page_builder_templates:

id UUID PK

name
slug
description

thumbnail_id UUID FK -> media.id

category_id UUID FK -> template_categories.id

is_premium
is_enabled

sort_order

created_at
updated_at

page_builder_documents

Instead of storing the JSON inside templates

Create

id UUID PK

template_id UUID FK

version INT

document JSONB

schema_version INT

published BOOLEAN

created_at

Better Architecture

Instead of

page_builder_templates

document JSONB

Do

page_builder_templates
        │
        │
        ▼
page_builder_documents

Much cleaner.

3. Should page_documents remain?

Yes.

I actually recommend changing the naming.

Current

page_documents

↓

profile_documents

Because those belong to the user's page.

Then create another table

template_documents

for admin templates.

So you have

Admin Templates
        │
        ▼
template_documents

Users
      │
      ▼
profile_documents

Very scalable.

4. Media Table

Every image in the system should come from one place.

Instead of

avatar_url

thumbnail_url

preview_url

Everything becomes

media

id

owner_id

storage_path

mime

size

created_at

Then

profiles.avatar_id

links.thumbnail_id

themes.preview_id

templates.thumbnail_id
5. Final Recommended Database Structure
auth.users
    │
    ▼
profiles
    │
    ├── links
    │      ├── link_types
    │      ├── link_categories
    │      └── analytics_events
    │
    ├── social_profiles
    │      └── social_platforms
    │
    ├── profile_documents
    │
    ├── subscriptions
    │      └── plans
    │
    ├── custom_domains
    │
    ├── notifications
    │
    ├── api_keys
    │
    ├── api_rate_limits
    │
    ├── reports
    │
    └── profile_blocks
             └── block_types

themes
    │
    └── theme_categories

page_builder_templates
    │
    ├── template_categories
    │
    └── template_documents

media

countries

devices

browsers

event_types

roles

profile_status

button_styles

link_presets
