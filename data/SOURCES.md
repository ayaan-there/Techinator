# Dataset sources

Research guide for Techinator's 320+ entity dataset. Every factual field in `entries.json` should be traceable to a cited source; the URL directories below are starting points, not permission to infer facts that a page does not state.

## Coverage plan (326 unique entities)

| Category | Target |
| --- | ---: |
| India-relevant people, companies, products and public digital infrastructure | 60 |
| Global technology people | 45 |
| Programming/query languages and shells | 40 |
| Frameworks, runtimes and libraries | 45 |
| Developer tools, browsers, clouds and hardware platforms | 40 |
| Operating systems and kernels | 20 |
| Databases and data platforms | 15 |
| Global technology companies | 36 |
| Consumer products and online services | 25 |
| **Total** | **326** |

Keep parent organizations and products as distinct entries (for example, Alphabet, Google Search and Android). Deduplicate redirects, former names and corporate successors before counting.

## Authoritative source hierarchy

1. **Official primary source:** biography, company history, project documentation, release announcement, standards page, government service page, or source-repository license.
2. **Institutional primary/reputable source:** university, museum, NASA, ACM, IEEE, W3C, Ecma, ISO, IETF, OSI, accelerator profile, or regulator.
3. **Reference fallback:** Wikipedia/Wikidata for dates, identities and disambiguation when an official page is unavailable or impractical. Follow article footnotes to the underlying source where possible.
4. **Do not use as sole support:** unsourced listicles, search snippets, generated answers, marketing superlatives, or current valuation/user-count claims.

| Needed fact | Best evidence |
| --- | --- |
| Canonical name and aliases | Official product/company page; official biography; Wikidata labels and aliases for discovery |
| Birth/founding/release year | Official bio/history/release notes; dated institutional source; referenced encyclopedia as fallback |
| Country | Distinguish birthplace, citizenship, project origin, incorporation and current headquarters; do not merge them |
| Roles/tags | Official description and documentation; use neutral tags such as `person`, `language`, `framework`, `database`, `OS`, `company` |
| Open-source status | Current official license/repository plus distribution terms; use `N/A` for people, companies and standards |
| Fun fact | One short, non-volatile fact explicitly present in the cited page (name origin, predecessor, mascot, original purpose) |

## Required Indian entries: verified starting points

`N/A` below means open-source status does not apply to a person or a company itself. Commercial products should not be marked open source merely because the organization maintains some open-source projects.

| Entity | Concise source notes and fun fact | Sources |
| --- | --- | --- |
| **Infosys** | 1981; India; IT services/consulting; N/A. Fun fact: founded by seven engineers. | [Official history](https://www.infosys.com/about/history.html) · [Reference](https://en.wikipedia.org/wiki/Infosys) |
| **Zoho** | 1996; India/US connection, with Chennai and Austin bases; business SaaS; proprietary products. Fun fact: the company says it has never taken investor money. | [Official about/history](https://www.zoho.com/aboutus.html) · [Reference](https://en.wikipedia.org/wiki/Zoho_Corporation) |
| **Razorpay** | 2014; Bengaluru, India; payments/fintech; proprietary service. Fun fact: Harshil Mathur and Shashank Kumar met at IIT Roorkee and entered YC's Winter 2015 batch. | [Official about](https://razorpay.com/about/) · [YC company profile](https://www.ycombinator.com/companies/razorpay) |
| **Flipkart** | 2007; Bengaluru, India; e-commerce; proprietary service. Fun fact: it initially focused on selling books online. | [Official company story](https://stories.flipkart.com/about-us/about-us) · [Reference](https://en.wikipedia.org/wiki/Flipkart) |
| **Sundar Pichai** | Born 1972; Indian-American executive; CEO of Google and Alphabet; N/A. Fun fact: he began his career as a materials engineer and later led work including Chrome. | [Official CEO page](https://blog.google/inside-google/message-ceo/) · [Biography reference](https://en.wikipedia.org/wiki/Sundar_Pichai) |
| **Satya Nadella** | Born 1967; Indian-American executive; Microsoft chair/CEO; N/A. Fun fact: he joined Microsoft in 1992 after working at Sun Microsystems. | [Official Microsoft biography](https://news.microsoft.com/source/exec/satya-nadella/) · [Birth-year reference](https://en.wikipedia.org/wiki/Satya_Nadella) |
| **Nandan Nilekani** | Born 1955; Indian entrepreneur and digital-public-infrastructure leader; Infosys co-founder and former UIDAI chairman; N/A. Fun fact: his career links both Infosys and Aadhaar. | [Official Infosys profile](https://www.infosys.com/about/management-profiles/nandan-nilekani.html) · [Biography reference](https://en.wikipedia.org/wiki/Nandan_Nilekani) |

Some corporate sites block automated retrieval (including Infosys); retain the canonical URL but verify the visible page manually and use the reference source for the specific date when necessary. Nilekani's former personal domain currently redirects away from a biography and should **not** be used as the primary source.

## Additional India-relevant official directory

Use the linked page for identity/role and locate its official history, leadership, documentation and terms pages before filling the remaining fields.

| Entity | Official URL | Entity | Official URL |
| --- | --- | --- | --- |
| TCS | https://www.tcs.com/who-we-are | Wipro | https://www.wipro.com/about-us/ |
| HCLTech | https://www.hcltech.com/about-us | Tech Mahindra | https://www.techmahindra.com/en-in/ |
| Freshworks | https://www.freshworks.com/ | Postman | https://www.postman.com/ |
| BrowserStack | https://www.browserstack.com/ | Hasura | https://hasura.io/ |
| PhonePe | https://www.phonepe.com/ | Zerodha | https://zerodha.com/ |
| Zomato | https://www.zomato.com/ | Swiggy | https://www.swiggy.com/ |
| NPCI | https://www.npci.org.in/ | UPI | https://www.npci.org.in/what-we-do/upi/product-overview |
| UIDAI / Aadhaar | https://uidai.gov.in/ | DigiLocker | https://www.digilocker.gov.in/ |
| ONDC | https://ondc.org/ | ISRO | https://www.isro.gov.in/ |
| Tally Solutions | https://tallysolutions.com/ | MapmyIndia | https://www.mapmyindia.com/ |

For government platforms, cite the responsible department and launch notification for the year. “Open network,” publicly accessible APIs and open-source software are different claims; record them separately.

## Major global official URL bibliography

### People and institutional biographies

| Person/source | Official or institutional URL |
| --- | --- |
| Tim Berners-Lee | https://www.w3.org/People/Berners-Lee/ |
| Guido van Rossum | https://gvanrossum.github.io/ |
| Bjarne Stroustrup | https://www.stroustrup.com/ |
| Dennis Ritchie archive | https://www.bell-labs.com/usr/dmr/www/ |
| Ken Thompson archive | https://9p.io/cm/cs/who/ken/ |
| Richard Stallman | https://www.stallman.org/ |
| Steve Jobs | https://www.apple.com/stevejobs/ |
| Donald Knuth | https://www-cs-faculty.stanford.edu/~knuth/ |
| Barbara Liskov | https://www.csail.mit.edu/person/barbara-liskov |
| Fei-Fei Li | https://profiles.stanford.edu/fei-fei-li |
| Geoffrey Hinton | https://www.cs.toronto.edu/~hinton/ |
| Linus Torvalds / Linux work | https://github.com/torvalds · https://www.kernel.org/ |
| ACM Turing Award biographies | https://amturing.acm.org/byyear.cfm |
| Computer History Museum | https://computerhistory.org/exhibits/ |
| NASA history biographies | https://www.nasa.gov/history/ |

For historical people without an official page, prefer a named museum, university or national institution. Use Wikipedia as the secondary cross-check rather than inventing a birth year or nationality.

### Languages and standards

| Entity | Official starting point(s) |
| --- | --- |
| Python | https://www.python.org/ · https://docs.python.org/3/faq/general.html · https://docs.python.org/3/license.html |
| JavaScript / ECMAScript | https://developer.mozilla.org/en-US/docs/Web/JavaScript · https://ecma-international.org/publications-and-standards/standards/ecma-262/ |
| TypeScript | https://www.typescriptlang.org/ · https://github.com/microsoft/TypeScript |
| Java / OpenJDK | https://dev.java/ · https://openjdk.org/ |
| C++ | https://isocpp.org/ · https://www.stroustrup.com/ |
| C# | https://learn.microsoft.com/en-us/dotnet/csharp/ |
| Go | https://go.dev/doc/faq · https://go.dev/LICENSE |
| Rust | https://www.rust-lang.org/ · https://www.rust-lang.org/policies/licenses |
| Ruby | https://www.ruby-lang.org/en/about/ |
| PHP | https://www.php.net/manual/en/history.php.php |
| Swift | https://www.swift.org/about/ |
| Kotlin | https://kotlinlang.org/docs/faq.html |
| Dart | https://dart.dev/overview |
| R | https://www.r-project.org/about.html · https://www.r-project.org/Licenses/ |
| MATLAB | https://www.mathworks.com/products/matlab.html |
| Julia | https://julialang.org/ · https://julialang.org/license/ |
| Bash | https://www.gnu.org/software/bash/ |
| WebAssembly | https://webassembly.org/ · https://github.com/WebAssembly/spec |
| Scratch | https://scratch.mit.edu/about |
| Fortran | https://fortran-lang.org/ · https://www.ibm.com/history/fortran |

Language standards are not themselves “open source.” Record the standard separately from the license of a compiler or reference implementation. Distinguish project start, public announcement, first release and 1.0 dates.

### Frameworks, runtimes and data/ML projects

| Entity | Official URL | Entity | Official URL |
| --- | --- | --- | --- |
| React | https://react.dev/ | Angular | https://angular.dev/ |
| Vue | https://vuejs.org/ | Svelte | https://svelte.dev/ |
| Next.js | https://nextjs.org/ | Django | https://www.djangoproject.com/ |
| Flask | https://flask.palletsprojects.com/ | FastAPI | https://fastapi.tiangolo.com/ |
| Ruby on Rails | https://rubyonrails.org/ | Spring Framework | https://spring.io/projects/spring-framework |
| Node.js | https://nodejs.org/ | Deno | https://deno.land/ |
| TensorFlow | https://www.tensorflow.org/ | PyTorch | https://pytorch.org/ |
| Flutter | https://flutter.dev/ | Apache Spark | https://spark.apache.org/ |
| Apache Kafka | https://kafka.apache.org/ | Apache Hadoop | https://hadoop.apache.org/ |

Add the canonical repository `LICENSE`/`LICENSE.txt` URL and first-release announcement for each selected project. For Remix, note its convergence with React Router rather than treating old and current project descriptions as interchangeable.

### Tools, operating systems, databases and clouds

| Entity | Official starting point(s) |
| --- | --- |
| Git | https://git-scm.com/ · https://github.com/git/git |
| VS Code | https://code.visualstudio.com/ · https://github.com/microsoft/vscode |
| Docker | https://www.docker.com/ · https://docs.docker.com/ |
| Kubernetes | https://kubernetes.io/ |
| Terraform | https://developer.hashicorp.com/terraform · https://github.com/hashicorp/terraform |
| Ansible | https://docs.ansible.com/ |
| Jenkins | https://www.jenkins.io/ |
| Chromium / Chrome | https://www.chromium.org/ · https://www.google.com/chrome/ |
| Firefox | https://www.mozilla.org/firefox/ · https://github.com/mozilla-firefox/firefox |
| Linux kernel | https://www.kernel.org/ |
| Windows | https://www.microsoft.com/windows/ |
| macOS | https://www.apple.com/macos/ |
| Android / AOSP | https://www.android.com/ · https://source.android.com/ |
| Ubuntu | https://ubuntu.com/ |
| Debian | https://www.debian.org/ |
| PostgreSQL | https://www.postgresql.org/ · https://www.postgresql.org/about/licence/ |
| MySQL | https://www.mysql.com/ · https://github.com/mysql/mysql-server |
| MariaDB | https://mariadb.org/ |
| SQLite | https://www.sqlite.org/ · https://www.sqlite.org/copyright.html |
| MongoDB | https://www.mongodb.com/ · https://www.mongodb.com/legal/licensing/server-side-public-license |
| Redis | https://redis.io/ · https://github.com/redis/redis |
| Elasticsearch | https://www.elastic.co/elasticsearch · https://www.elastic.co/licensing/elastic-license |
| AWS | https://aws.amazon.com/ |
| Microsoft Azure | https://azure.microsoft.com/ |
| Google Cloud | https://cloud.google.com/ |

License checks must be version-aware: VS Code source versus Microsoft binaries, Chromium versus Chrome, AOSP versus Google services, Docker Engine versus Docker Desktop, and open-core/database editions are not interchangeable. Check the current upstream license for Redis, Elasticsearch, MongoDB and Terraform rather than copying older descriptions.

### Global companies

| Entity | Official URL | Entity | Official URL |
| --- | --- | --- | --- |
| Apple | https://www.apple.com/ | Microsoft | https://www.microsoft.com/about |
| Alphabet | https://abc.xyz/ | Amazon | https://www.aboutamazon.com/ |
| Meta | https://about.meta.com/ | Nvidia | https://www.nvidia.com/en-us/about-nvidia/ |
| Intel | https://www.intel.com/content/www/us/en/company-overview/company-overview.html | AMD | https://www.amd.com/ |
| IBM | https://www.ibm.com/history | Oracle | https://www.oracle.com/corporate/ |
| SAP | https://www.sap.com/about.html | Salesforce | https://www.salesforce.com/company/ |
| Adobe | https://www.adobe.com/about-adobe.html | Cisco | https://www.cisco.com/c/en/us/about.html |
| Samsung Electronics | https://www.samsung.com/global/ir/ | TSMC | https://www.tsmc.com/english/aboutTSMC |
| ASML | https://www.asml.com/en/company | OpenAI | https://openai.com/about/ |
| Anthropic | https://www.anthropic.com/company | Google DeepMind | https://deepmind.google/about/ |

### Consumer products and platforms

| Entity | Official URL | Entity | Official URL |
| --- | --- | --- | --- |
| iPhone | https://www.apple.com/iphone/ | YouTube | https://www.youtube.com/about/ |
| WhatsApp | https://about.fb.com/news/2014/02/facebook-to-acquire-whatsapp/ | Instagram | https://about.instagram.com/ |
| ChatGPT | https://openai.com/chatgpt/overview/ | Claude | https://www.anthropic.com/claude |
| Gemini | https://gemini.google.com/ | Xbox | https://www.xbox.com/ |
| PlayStation | https://www.playstation.com/ | Raspberry Pi | https://www.raspberrypi.com/about/ |
| Arduino | https://www.arduino.cc/en/about | Signal | https://signal.org/ |

Acquisition announcements can verify ownership and dates, but use the product's current official page for its present role/name.

## Reusable Wikipedia/Wikidata methodology

### 1. Resolve the right entity

1. Search Wikidata with `action=wbsearchentities&search=NAME&language=en&format=json`.
2. Inspect `P31` (“instance of”), description and aliases. Do not confuse a company, product, language and person with similar names.
3. Save the QID, canonical English label and enwiki sitelink. Record former names separately rather than merging distinct successor entities.

Discovery endpoint:

```text
https://www.wikidata.org/w/api.php?action=wbsearchentities&search=Python&language=en&format=json
```

### 2. Retrieve structured claims and references

```text
https://www.wikidata.org/w/api.php?action=wbgetentities&ids=QID&props=labels%7Cdescriptions%7Caliases%7Cclaims%7Csitelinks&languages=en&sitefilter=enwiki&format=json
```

Useful properties:

| Field | Wikidata property | Validation rule |
| --- | --- | --- |
| Birth date | `P569` | Use for people; never substitute organization inception `P571` |
| Inception | `P571` | May mean project start, company incorporation or renamed entity—not automatically first public release |
| Official website | `P856` | Discovery only; follow to official history/docs |
| Country / citizenship | `P17` / `P27` | Do not use citizenship as current residence or company HQ |
| Country of origin / HQ | `P495` / `P159` | Store as different fields; headquarters can move |
| Creator / developer | `P170` / `P178` | Distinguish original creator from current maintainer |
| License | `P275` | Check qualifiers, version and current upstream license |
| Occupation / instance of | `P106` / `P31` | Use for candidate tags, not unreviewed final labels |
| Named after | `P138` | Useful lead for a fun fact; still verify with a readable source |
| Official release / version | `P306` / `P348` | Optional corroboration; official release notes are preferable |

Inspect each claim's qualifiers and `references`, especially `P854` (reference URL), `P248` (stated in) and `P813` (retrieved). Multiple values may represent history rather than an error. Never silently take the first array item.

### 3. Use Wikipedia for readable corroboration

```text
https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=extracts%7Cpageprops&exintro=1&explaintext=1&titles=TITLE
```

- Use the intro to discover names, dates and roles; follow the article's numbered citations for the final evidence.
- Save the resolved title after redirects and, when stability matters, the page `oldid` alongside the canonical article URL.
- Batch conservatively, URL-encode titles, send a descriptive `User-Agent`, and respect rate limits. Do not repeatedly fetch after a 429.
- Wikipedia and Wikidata are tertiary/community-maintained sources. Official facts take precedence; unresolved conflicts should be marked `needs_review`, not averaged or guessed.

### 4. Optional SPARQL cross-check

The following example uses Python (`Q28865`) and JavaScript (`Q2005`). Replace the QIDs after disambiguation; run at https://query.wikidata.org/ and expect multiple rows when an item has multiple licenses or dates.

```sparql
SELECT ?item ?itemLabel ?inception ?official ?licenseLabel WHERE {
  VALUES ?item { wd:Q28865 wd:Q2005 }
  OPTIONAL { ?item wdt:P571 ?inception. }
  OPTIONAL { ?item wdt:P856 ?official. }
  OPTIONAL { ?item wdt:P275 ?license. }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}
```

SPARQL is a cross-check and discovery aid, not a substitute for reading official history and license pages.

## Per-entry research record and QA gate

Recommended evidence record (the application schema remains owned by the data builder):

```text
entity | QID (if any) | category | year + year meaning | country + country meaning
roles/tags | OSS status + license + checked version/date | fun fact
primary URL | secondary URL | accessed date | verification status
```

Before accepting an entry:

- [ ] Name resolves to one intended entity; no duplicate former/current names.
- [ ] Year has a meaning (`birth`, `project_start`, `founded`, `announced`, `first_release`, or `v1`).
- [ ] Country field does not conflate origin, nationality and headquarters.
- [ ] Every role/tag and the fun fact are supported by a linked page.
- [ ] Open-source status is `yes`, `no`, `mixed`, `source_available`, or `N/A`, with license/version evidence where relevant.
- [ ] No volatile rankings, valuations, user counts or “first/best/largest” claims without dated evidence.
- [ ] At least one primary source is used when practical; Wikipedia/Wikidata is otherwise explicitly a fallback.
- [ ] Conflicts and inaccessible pages are marked for manual review rather than filled from memory.

## Caveats

- This file supplies a **326-entry coverage plan and reusable bibliography/methodology**, not 326 completed entity records.
- Official URLs move; redirected pages are normal, but 403/404 pages require manual replacement. Root pages are discovery sources, not proof of every listed date.
- Company renames, acquisitions, current leadership and license terms require an access-date check immediately before dataset publication.
- Historical releases often have several defensible years. Preserve the distinction instead of forcing a single unexplained `year`.
- A “fun fact” must still be factual and sourced; omit it when no reliable concise fact is available.
