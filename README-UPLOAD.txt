SOFTALGO TECHNOLOGIES — FINAL WEBSITE PACKAGE
=============================================

This is the complete website. Upload ALL files in this folder to your
GitHub repository in ONE go. Nothing else is needed.

HOW TO UPLOAD (one time only)
-----------------------------
1. Open your repository on github.com
2. Click  Add file  ->  Upload files
3. Select every file in this folder and drag them into the page
4. Click  Commit changes
5. Wait about one minute for Netlify to publish
6. Open the site and press  Ctrl + Shift + R  (hard refresh)

Do not create any sub-folders. Every file belongs in the repository root.

WHAT IS IN HERE
---------------
25 HTML pages ........ home, services, pricing, industries, portfolio,
                       training, careers, blog, 2 articles, contact,
                       systems + 8 system pages, app demo, privacy,
                       terms, 404
styles.css / style.css  base layout
theme.css ............. the dark + light design system
script.js ............. menu, animations, popup, theme switch
images / video ........ all photos, logos, favicon and the intro video
sitemap.xml / robots.txt

LOGO FILES
----------
logo-mark.png .... the S monogram, used in the header and footer
logo.png ......... the full logo (mark + wordmark + tagline)
favicon.ico ...... browser tab icon (16/32/48/64)
favicon.png ...... browser tab icon, 512px

ADMIN PANEL (edit the site without uploading files)
-----------------------------------------------
Open:  /admin.html   on your live site.

One-time setup — in Netlify, go to:
  Site configuration -> Environment variables -> Add a variable

  ADMIN_PASSWORD   the password you will type on the admin page
  GITHUB_TOKEN     a GitHub token with "Contents: read and write" on this repo
  GITHUB_REPO      softalgotechnologies-cloud/softalgotechnologies
  GITHUB_BRANCH    main

Then redeploy once (Deploys -> Trigger deploy).
From then on: log in at /admin.html, edit, press Save & publish.
It commits content.json to GitHub and Netlify republishes in about a minute.

What the panel edits: projects, reviews, blog posts, and site details
(email, phones, WhatsApp, offices, social links).

AFTER UPLOADING — TWO THINGS TO DO IN NETLIFY
---------------------------------------------
1. Forms -> Form notifications -> Add notification -> Email
   -> softalgotechnologies@gmail.com -> Save
   (without this, enquiries are saved but never emailed to you)

2. Check the two Google Maps on the Contact page display correctly.
