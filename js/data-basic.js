/* Basic track — AWS Certified Cloud Practitioner (CLF-C02) level.
   Each lesson: id, title, summary, minutes, videos[{id,title,channel}], content (HTML), quiz[{q, options[], answer(index), explain}] */
window.TRACKS = window.TRACKS || {};
window.TRACKS.basic = {
  id: "basic",
  title: "Basic",
  subtitle: "Cloud Practitioner foundations",
  cert: "AWS Certified Cloud Practitioner (CLF-C02)",
  description:
    "Start here if you are new to AWS. You will learn what the cloud is, how AWS is organised around the world, and the core services every role touches: IAM, EC2, S3, VPC, databases, billing and security.",
  fullCourse: { id: "SOTamWNgDKc", title: "AWS Certified Cloud Practitioner — full course", channel: "freeCodeCamp.org" },
  lessons: [
    {
      id: "b1",
      title: "Cloud computing & AWS global infrastructure",
      summary: "What the cloud is, why companies use it, and how Regions, Availability Zones and edge locations fit together.",
      minutes: 20,
      videos: [{ id: "Fi1KaVrWYTE", title: "AWS Global Infrastructure Explained in 3 Minutes", channel: "Tiny Technical Tutorials" }],
      content: `
<h2>What is cloud computing?</h2>
<p>Cloud computing is the <strong>on-demand delivery of IT resources over the internet with pay-as-you-go pricing</strong>. Instead of buying servers, storage and networking gear and running a data center, you rent exactly what you need from a provider like AWS, for as long as you need it.</p>
<h3>The six advantages of cloud (as AWS frames them)</h3>
<ol>
  <li><strong>Trade fixed expense for variable expense</strong> — pay only when you consume resources.</li>
  <li><strong>Benefit from massive economies of scale</strong> — AWS buys at huge volume and passes savings on.</li>
  <li><strong>Stop guessing capacity</strong> — scale up or down in minutes.</li>
  <li><strong>Increase speed and agility</strong> — new resources are a click or API call away.</li>
  <li><strong>Stop spending money running data centers</strong> — focus on your product, not racking servers.</li>
  <li><strong>Go global in minutes</strong> — deploy close to users in many countries.</li>
</ol>
<h3>Service models</h3>
<table>
  <tr><th>Model</th><th>You manage</th><th>AWS example</th></tr>
  <tr><td>IaaS — Infrastructure as a Service</td><td>OS, runtime, app, data</td><td>Amazon EC2</td></tr>
  <tr><td>PaaS — Platform as a Service</td><td>App and data</td><td>AWS Elastic Beanstalk</td></tr>
  <tr><td>SaaS — Software as a Service</td><td>Just your usage/data</td><td>Amazon WorkMail, Amazon Chime</td></tr>
</table>
<h3>Deployment models</h3>
<ul>
  <li><strong>Cloud (all-in)</strong> — everything runs in AWS.</li>
  <li><strong>Hybrid</strong> — on-premises systems connected to AWS (e.g. via VPN or Direct Connect).</li>
  <li><strong>On-premises / private cloud</strong> — virtualised resources in your own data center (AWS Outposts brings AWS hardware on-prem).</li>
</ul>

<h2>AWS global infrastructure</h2>
<dl>
  <dt>Region</dt>
  <dd>A physical geographic area (e.g. <code>us-east-1</code> N. Virginia, <code>eu-central-1</code> Frankfurt). Regions are isolated from each other. Choose one based on <em>compliance/data residency, latency to users, service availability, and price</em>.</dd>
  <dt>Availability Zone (AZ)</dt>
  <dd>One or more discrete data centers with redundant power, networking and connectivity inside a Region. Every Region has at least three AZs (e.g. <code>us-east-1a</code>, <code>us-east-1b</code>). AZs are far enough apart to avoid shared disasters but connected with low-latency links. Spreading workloads across AZs is the foundation of high availability.</dd>
  <dt>Edge location / Point of Presence</dt>
  <dd>Hundreds of sites worldwide used by <strong>Amazon CloudFront</strong> (CDN) and <strong>Route 53</strong> (DNS) to cache content and answer requests close to users.</dd>
  <dt>Local Zones & Wavelength</dt>
  <dd>Extensions of a Region placed in large metro areas (Local Zones) or inside 5G carrier networks (Wavelength) for single-digit-millisecond latency.</dd>
</dl>
<div class="callout tip"><strong>Exam tip:</strong> "Highly available" almost always means <em>multiple AZs</em>. "Disaster recovery across geographies" usually means <em>multiple Regions</em>.</div>

<h2>How you interact with AWS</h2>
<ul>
  <li><strong>AWS Management Console</strong> — the web UI.</li>
  <li><strong>AWS CLI</strong> — command-line tool, scriptable.</li>
  <li><strong>SDKs</strong> — libraries for Python (boto3), JavaScript, Java, Go, etc.</li>
  <li><strong>Infrastructure as Code</strong> — CloudFormation, CDK, Terraform (covered in the advanced track).</li>
</ul>
<pre><code># List all Regions available to your account
aws ec2 describe-regions --query "Regions[].RegionName" --output table</code></pre>
`,
      quiz: [
        { q: "Which best describes an Availability Zone?", options: ["A single edge location used by CloudFront", "One or more discrete data centers within a Region", "A geographic area containing many Regions", "A dedicated server for one customer"], answer: 1, explain: "An AZ is one or more data centers with redundant power and networking, located inside a Region." },
        { q: "A company must keep customer data inside Germany. What should drive their choice?", options: ["Choose the cheapest Region", "Choose the Region with the most services", "Choose a Region that meets data-residency requirements", "Use edge locations only"], answer: 2, explain: "Compliance and data residency come first when picking a Region." },
        { q: "Which AWS service uses edge locations to cache content near users?", options: ["Amazon EC2", "Amazon CloudFront", "Amazon RDS", "AWS IAM"], answer: 1, explain: "CloudFront is AWS's CDN and serves cached content from edge locations." },
      ],
    },
    {
      id: "b2",
      title: "IAM — Identity and Access Management",
      summary: "Users, groups, roles and policies; the root account; MFA and least privilege.",
      minutes: 25,
      videos: [{ id: "SoLW3NKO5Ec", title: "AWS IAM Tutorial for Beginners", channel: "AWS with Jaymit" }],
      content: `
<h2>What IAM does</h2>
<p>IAM controls <strong>who</strong> (authentication) can do <strong>what</strong> (authorization) on <strong>which</strong> AWS resources. IAM is a <em>global</em> service — it is not tied to a Region — and it is free.</p>

<h2>The building blocks</h2>
<dl>
  <dt>Root user</dt>
  <dd>The email you signed up with. It has unrestricted access and cannot be limited by IAM policies. <strong>Enable MFA on it, don't create access keys for it, and don't use it for daily work.</strong></dd>
  <dt>IAM user</dt>
  <dd>A long-lived identity for a person or application, with a console password and/or access keys. In modern setups, humans usually sign in through <strong>IAM Identity Center</strong> (SSO) instead of individual IAM users.</dd>
  <dt>IAM group</dt>
  <dd>A collection of users. Attach policies to the group so every member inherits them (e.g. <em>Developers</em>, <em>Admins</em>). Groups cannot contain other groups.</dd>
  <dt>IAM role</dt>
  <dd>An identity with permissions but <strong>no long-term credentials</strong>. It is <em>assumed</em> by a user, an AWS service (e.g. an EC2 instance or a Lambda function), or an external identity, and it hands out <strong>temporary credentials</strong> via AWS STS.</dd>
  <dt>Policy</dt>
  <dd>A JSON document that allows or denies actions on resources.</dd>
</dl>

<h2>Anatomy of a policy</h2>
<pre><code>{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ReadReportsBucket",
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:ListBucket"],
      "Resource": [
        "arn:aws:s3:::company-reports",
        "arn:aws:s3:::company-reports/*"
      ]
    }
  ]
}</code></pre>
<ul>
  <li><strong>Effect</strong> — <code>Allow</code> or <code>Deny</code>.</li>
  <li><strong>Action</strong> — API calls, written <code>service:Operation</code>.</li>
  <li><strong>Resource</strong> — the ARN(s) the statement applies to.</li>
  <li><strong>Condition</strong> (optional) — e.g. only from a certain IP, only with MFA.</li>
</ul>
<div class="callout"><strong>Evaluation rule:</strong> everything is <em>implicitly denied</em> by default. An explicit <code>Allow</code> grants access. An explicit <code>Deny</code> always wins over any Allow.</div>

<h2>Best practices</h2>
<ol>
  <li>Lock away the root user; enable MFA on it.</li>
  <li>Apply <strong>least privilege</strong> — grant only what's needed, then widen if required.</li>
  <li>Use <strong>roles</strong> for applications and AWS services; never hard-code access keys in code.</li>
  <li>Prefer IAM Identity Center for human access across many accounts.</li>
  <li>Require MFA for privileged users; set a strong password policy.</li>
  <li>Review unused permissions with <strong>IAM Access Analyzer</strong> and the credential report.</li>
</ol>

<h2>Try it</h2>
<pre><code># Who am I right now?
aws sts get-caller-identity

# Create a group and attach a managed read-only policy
aws iam create-group --group-name Auditors
aws iam attach-group-policy --group-name Auditors \\
  --policy-arn arn:aws:iam::aws:policy/ReadOnlyAccess</code></pre>
`,
      quiz: [
        { q: "An EC2 instance needs to read from an S3 bucket. What is the recommended approach?", options: ["Store an IAM user's access keys on the instance", "Use the root user's keys", "Attach an IAM role to the instance", "Make the bucket public"], answer: 2, explain: "Roles give the instance temporary, automatically rotated credentials." },
        { q: "A user has a policy that Allows s3:* and another that explicitly Denies s3:DeleteObject. Can they delete objects?", options: ["Yes, Allow wins", "No, explicit Deny always wins", "Only if MFA is used", "Only in us-east-1"], answer: 1, explain: "An explicit Deny overrides any Allow." },
        { q: "Which statement about the root user is true?", options: ["It should be used for daily administration", "Its permissions can be restricted by IAM policies", "It should have MFA enabled and be used rarely", "It is created per Region"], answer: 2, explain: "Secure the root user with MFA and use it only for the few tasks that require it." },
      ],
    },
    {
      id: "b3",
      title: "Amazon EC2 — virtual servers",
      summary: "Instances, AMIs, instance types, security groups, key pairs, EBS and pricing options.",
      minutes: 30,
      videos: [{ id: "UQ5_9G7q-ec", title: "AWS EC2 Tutorial for Beginners: Launch Your First EC2 Instance", channel: "AWS with Jaymit" }],
      content: `
<h2>What is EC2?</h2>
<p>Amazon Elastic Compute Cloud (EC2) gives you resizable virtual machines called <strong>instances</strong>. You choose the operating system, CPU, memory, storage and networking, and you pay per second (Linux) or per hour while it runs.</p>

<h2>Key concepts when launching an instance</h2>
<dl>
  <dt>AMI (Amazon Machine Image)</dt>
  <dd>The template: OS + pre-installed software. E.g. Amazon Linux 2023, Ubuntu, Windows Server, or your own custom image.</dd>
  <dt>Instance type</dt>
  <dd>The hardware size, named like <code>t3.micro</code> = family <em>t</em>, generation <em>3</em>, size <em>micro</em>. Families: <strong>t/m</strong> general purpose, <strong>c</strong> compute-optimised, <strong>r/x</strong> memory-optimised, <strong>i/d</strong> storage-optimised, <strong>p/g/inf/trn</strong> accelerated (GPU/ML).</dd>
  <dt>Key pair</dt>
  <dd>Public/private key used for SSH (Linux) or decrypting the Windows admin password. Alternatively connect with <strong>EC2 Instance Connect</strong> or <strong>Systems Manager Session Manager</strong> (no open SSH port needed).</dd>
  <dt>Security group</dt>
  <dd>A <strong>stateful virtual firewall</strong> at the instance level. Only <em>allow</em> rules; everything else is denied. Return traffic is automatically allowed.</dd>
  <dt>User data</dt>
  <dd>A script that runs on first boot — great for installing packages.</dd>
</dl>

<h2>Storage for EC2</h2>
<ul>
  <li><strong>EBS (Elastic Block Store)</strong> — network-attached disk that persists independently of the instance; lives in one AZ; snapshot to S3 for backup. Types: gp3 (general SSD), io2 (high IOPS), st1/sc1 (HDD).</li>
  <li><strong>Instance store</strong> — physically attached, very fast, but <em>data is lost</em> when the instance stops or terminates.</li>
  <li><strong>EFS</strong> — shared NFS file system many Linux instances can mount at once, across AZs.</li>
</ul>

<h2>Pricing options</h2>
<table>
  <tr><th>Option</th><th>Best for</th><th>Savings vs On-Demand</th></tr>
  <tr><td>On-Demand</td><td>Short-term, unpredictable workloads</td><td>—</td></tr>
  <tr><td>Savings Plans</td><td>Steady usage, 1 or 3-year $/hour commitment, flexible across instance families</td><td>Up to ~72%</td></tr>
  <tr><td>Reserved Instances</td><td>Steady usage of a specific instance type, 1 or 3 years</td><td>Up to ~72%</td></tr>
  <tr><td>Spot Instances</td><td>Fault-tolerant, interruptible jobs (batch, CI, data processing)</td><td>Up to ~90%</td></tr>
  <tr><td>Dedicated Hosts</td><td>Licensing that is tied to physical cores/sockets, compliance</td><td>Most expensive</td></tr>
</table>

<h2>Instance lifecycle</h2>
<p><code>pending → running → stopping → stopped → (start again)</code> or <code>→ terminated</code>. You aren't billed for compute while stopped, but you still pay for attached EBS volumes.</p>

<h2>Hands-on: launch from the CLI</h2>
<pre><code>aws ec2 run-instances \\
  --image-id resolve:ssm:/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64 \\
  --instance-type t3.micro \\
  --key-name my-key \\
  --security-group-ids sg-0123456789abcdef0 \\
  --user-data '#!/bin/bash
dnf install -y nginx && systemctl enable --now nginx'</code></pre>
<div class="callout warn"><strong>Cost tip:</strong> terminate practice instances when you're done, and set a billing budget (lesson 7).</div>
`,
      quiz: [
        { q: "A nightly batch job can tolerate interruptions and must be as cheap as possible. Which pricing option fits?", options: ["On-Demand", "Dedicated Hosts", "Spot Instances", "Reserved Instances"], answer: 2, explain: "Spot offers the deepest discount for interruptible workloads." },
        { q: "Which statement about security groups is correct?", options: ["They are stateless", "They support explicit deny rules", "They are stateful and only contain allow rules", "They apply at the subnet level"], answer: 2, explain: "Security groups are stateful and allow-only. NACLs are the stateless, subnet-level option." },
        { q: "Which storage is lost when an instance is stopped?", options: ["EBS gp3 volume", "Instance store", "EFS", "S3"], answer: 1, explain: "Instance store is ephemeral and tied to the underlying host." },
      ],
    },
    {
      id: "b4",
      title: "Amazon S3 — object storage",
      summary: "Buckets and objects, storage classes, lifecycle rules, versioning and access control.",
      minutes: 25,
      videos: [{ id: "ohCH2yYwPFc", title: "AWS S3 for Absolute Beginners (2026)", channel: "AWS with Jaymit" }],
      content: `
<h2>What is S3?</h2>
<p>Amazon Simple Storage Service stores <strong>objects</strong> (files + metadata) inside <strong>buckets</strong>. It is designed for <strong>11 nines (99.999999999%) of durability</strong> and scales virtually without limit. Typical uses: backups, data lakes, static websites, media, logs.</p>
<ul>
  <li>Bucket names are <strong>globally unique</strong>; a bucket lives in one Region.</li>
  <li>An object is addressed by its <strong>key</strong>, e.g. <code>reports/2026/q3.pdf</code>. "Folders" are just key prefixes.</li>
  <li>Maximum object size: 5 TB (use multipart upload above ~100 MB).</li>
</ul>

<h2>Storage classes</h2>
<table>
  <tr><th>Class</th><th>Use case</th></tr>
  <tr><td>S3 Standard</td><td>Frequently accessed data</td></tr>
  <tr><td>S3 Intelligent-Tiering</td><td>Unknown or changing access patterns — moves objects between tiers automatically</td></tr>
  <tr><td>S3 Standard-IA</td><td>Infrequently accessed but needs fast retrieval</td></tr>
  <tr><td>S3 One Zone-IA</td><td>Re-creatable, infrequent data; stored in a single AZ</td></tr>
  <tr><td>S3 Glacier Instant Retrieval</td><td>Archive accessed ~once a quarter, millisecond retrieval</td></tr>
  <tr><td>S3 Glacier Flexible Retrieval</td><td>Archive, retrieval in minutes to hours</td></tr>
  <tr><td>S3 Glacier Deep Archive</td><td>Lowest cost, long-term retention, retrieval within 12–48 hours</td></tr>
  <tr><td>S3 Express One Zone</td><td>Single-digit-ms latency for performance-critical workloads</td></tr>
</table>
<p><strong>Lifecycle rules</strong> automate transitions (e.g. Standard → Standard-IA after 30 days → Glacier after 90 days → delete after 7 years).</p>

<h2>Protecting data</h2>
<ul>
  <li><strong>Block Public Access</strong> is on by default — keep it on unless you truly need public objects.</li>
  <li><strong>Bucket policies</strong> (resource-based JSON) and IAM policies control access.</li>
  <li><strong>Encryption at rest</strong>: all new objects are encrypted by default with SSE-S3; you can choose SSE-KMS for key control.</li>
  <li><strong>Versioning</strong> keeps every version of an object — protects against accidental overwrite/delete.</li>
  <li><strong>Replication</strong> (same-Region or cross-Region) copies objects to another bucket.</li>
  <li><strong>Presigned URLs</strong> grant time-limited access to a private object.</li>
</ul>

<h2>Hands-on</h2>
<pre><code>aws s3 mb s3://my-unique-training-bucket-12345
aws s3 cp ./notes.txt s3://my-unique-training-bucket-12345/notes.txt
aws s3 ls s3://my-unique-training-bucket-12345/
aws s3api put-bucket-versioning --bucket my-unique-training-bucket-12345 \\
  --versioning-configuration Status=Enabled
# Share for 1 hour
aws s3 presign s3://my-unique-training-bucket-12345/notes.txt --expires-in 3600</code></pre>
`,
      quiz: [
        { q: "Access patterns for a dataset are unpredictable. Which storage class minimises cost without manual tuning?", options: ["S3 Standard", "S3 Intelligent-Tiering", "S3 Glacier Deep Archive", "S3 One Zone-IA"], answer: 1, explain: "Intelligent-Tiering moves objects between access tiers automatically." },
        { q: "Which feature protects against accidental deletion of objects?", options: ["Transfer Acceleration", "Versioning", "Static website hosting", "Requester Pays"], answer: 1, explain: "With versioning, a delete adds a delete marker and older versions remain recoverable." },
        { q: "How do you give a partner temporary download access to one private object?", options: ["Make the bucket public", "Share your access keys", "Generate a presigned URL", "Disable encryption"], answer: 2, explain: "Presigned URLs grant time-limited access to a specific object." },
      ],
    },
    {
      id: "b5",
      title: "Networking basics — VPC",
      summary: "VPCs, subnets, route tables, internet & NAT gateways, security groups vs NACLs.",
      minutes: 30,
      videos: [{ id: "4xjE8Adjum0", title: "Amazon VPC Explained", channel: "Everything at Cloud" }],
      content: `
<h2>What is a VPC?</h2>
<p>An Amazon Virtual Private Cloud is your own <strong>logically isolated network</strong> inside an AWS Region. You define its IP range (CIDR block, e.g. <code>10.0.0.0/16</code>), split it into subnets, and control routing and firewalls. Every account has a <em>default VPC</em> in each Region so you can start quickly.</p>

<h2>Core components</h2>
<dl>
  <dt>Subnet</dt>
  <dd>A slice of the VPC's IP range that lives in <strong>one AZ</strong>. A <em>public subnet</em> has a route to an internet gateway; a <em>private subnet</em> does not.</dd>
  <dt>Route table</dt>
  <dd>Rules that decide where traffic goes, e.g. <code>0.0.0.0/0 → igw-xxxx</code>.</dd>
  <dt>Internet Gateway (IGW)</dt>
  <dd>Lets resources with public IPs in public subnets talk to the internet (both directions).</dd>
  <dt>NAT Gateway</dt>
  <dd>Sits in a public subnet and lets instances in <strong>private</strong> subnets make <em>outbound</em> connections (e.g. download updates) without being reachable from the internet. It is AZ-scoped and billed per hour + per GB.</dd>
  <dt>Elastic IP</dt>
  <dd>A static public IPv4 address you can attach to an instance or NAT gateway.</dd>
</dl>

<h2>Security groups vs Network ACLs</h2>
<table>
  <tr><th></th><th>Security group</th><th>Network ACL</th></tr>
  <tr><td>Applies to</td><td>Instance / ENI</td><td>Subnet</td></tr>
  <tr><td>State</td><td>Stateful (return traffic auto-allowed)</td><td>Stateless (allow return traffic explicitly)</td></tr>
  <tr><td>Rules</td><td>Allow only</td><td>Allow and Deny, evaluated in number order</td></tr>
  <tr><td>Typical use</td><td>Primary firewall</td><td>Coarse subnet-wide blocks (e.g. deny a bad IP range)</td></tr>
</table>

<h2>A classic 2-tier layout</h2>
<pre class="diagram">VPC 10.0.0.0/16
├── AZ a
│   ├── Public subnet  10.0.1.0/24  → Load balancer, NAT GW
│   └── Private subnet 10.0.11.0/24 → App servers, DB
└── AZ b
    ├── Public subnet  10.0.2.0/24  → Load balancer, NAT GW
    └── Private subnet 10.0.12.0/24 → App servers, DB (standby)</pre>

<h2>Connecting to other networks (preview)</h2>
<ul>
  <li><strong>Site-to-Site VPN</strong> — encrypted tunnel over the internet to your office.</li>
  <li><strong>AWS Direct Connect</strong> — dedicated private line to AWS.</li>
  <li><strong>VPC peering / Transit Gateway</strong> — connect VPCs together (advanced track).</li>
</ul>
<div class="callout tip"><strong>Remember:</strong> a subnet is public only because of its <em>route to an IGW</em>, not because of its name.</div>
`,
      quiz: [
        { q: "Instances in a private subnet need to download OS patches from the internet but must not be reachable from it. What do you add?", options: ["An internet gateway route in the private subnet", "A NAT gateway in a public subnet", "An Elastic IP on each instance", "A VPC peering connection"], answer: 1, explain: "A NAT gateway allows outbound-only internet access for private subnets." },
        { q: "What makes a subnet 'public'?", options: ["Its name contains 'public'", "It has a route table entry to an internet gateway", "It has a NACL", "It is in the first AZ"], answer: 1, explain: "Public subnets route 0.0.0.0/0 to an internet gateway." },
        { q: "You need to block one specific malicious IP range for an entire subnet. What should you use?", options: ["Security group deny rule", "Network ACL deny rule", "IAM policy", "Route 53"], answer: 1, explain: "Security groups can't deny; NACLs support explicit deny rules at the subnet level." },
      ],
    },
    {
      id: "b6",
      title: "Databases on AWS",
      summary: "Relational (RDS, Aurora) vs NoSQL (DynamoDB), plus caching and analytics options.",
      minutes: 20,
      videos: [{ id: "b2nqgUiLgvw", title: "AWS RDS vs. DynamoDB: Choosing the Right Database", channel: "Cloudiofy" }],
      content: `
<h2>Managed databases</h2>
<p>AWS runs the database engine for you: provisioning, patching, backups and failover. You focus on schema, queries and data.</p>

<h2>Relational: Amazon RDS & Aurora</h2>
<ul>
  <li><strong>Amazon RDS</strong> supports MySQL, PostgreSQL, MariaDB, Oracle, SQL Server and Db2.</li>
  <li><strong>Multi-AZ</strong> deployment keeps a synchronous standby in another AZ for automatic failover — this is for <em>high availability</em>.</li>
  <li><strong>Read replicas</strong> (asynchronous) offload read traffic — this is for <em>read scaling</em>, and can be cross-Region.</li>
  <li>Automated backups with point-in-time restore, plus manual snapshots.</li>
  <li><strong>Amazon Aurora</strong> — AWS-built, MySQL/PostgreSQL-compatible engine with storage replicated 6 ways across 3 AZs; <strong>Aurora Serverless v2</strong> scales capacity automatically.</li>
</ul>

<h2>NoSQL: Amazon DynamoDB</h2>
<ul>
  <li>Fully managed, serverless <strong>key-value and document</strong> database with single-digit-millisecond performance at any scale.</li>
  <li>Tables, items and attributes; every item has a <strong>partition key</strong> (and optional sort key).</li>
  <li>Capacity modes: <em>on-demand</em> (pay per request) or <em>provisioned</em> (with auto scaling).</li>
  <li>Features: global tables (multi-Region, active-active), point-in-time recovery, TTL, streams, transactions.</li>
</ul>

<h2>Choosing</h2>
<table>
  <tr><th>Need</th><th>Pick</th></tr>
  <tr><td>Complex joins, transactions across tables, existing SQL app</td><td>RDS / Aurora</td></tr>
  <tr><td>Massive scale, simple access patterns, serverless</td><td>DynamoDB</td></tr>
  <tr><td>In-memory cache / sub-ms reads</td><td>ElastiCache (Redis/Valkey, Memcached), DynamoDB Accelerator (DAX)</td></tr>
  <tr><td>Data warehouse / analytics (OLAP)</td><td>Amazon Redshift</td></tr>
  <tr><td>Graph relationships</td><td>Amazon Neptune</td></tr>
  <tr><td>MongoDB-compatible documents</td><td>Amazon DocumentDB</td></tr>
  <tr><td>Migrate an existing DB to AWS</td><td>AWS Database Migration Service (DMS)</td></tr>
</table>
<div class="callout tip"><strong>Exam tip:</strong> Multi-AZ = availability. Read replicas = performance.</div>
`,
      quiz: [
        { q: "An RDS database must survive the loss of an AZ with automatic failover. What should you enable?", options: ["Read replicas", "Multi-AZ deployment", "Larger instance size", "Cross-Region snapshots only"], answer: 1, explain: "Multi-AZ maintains a synchronous standby and fails over automatically." },
        { q: "Which service is a serverless key-value database with single-digit-ms latency?", options: ["Amazon Redshift", "Amazon RDS", "Amazon DynamoDB", "Amazon Neptune"], answer: 2, explain: "DynamoDB is AWS's serverless NoSQL key-value/document database." },
        { q: "Which service is designed for data warehousing and analytics?", options: ["Amazon Redshift", "Amazon ElastiCache", "Amazon DocumentDB", "AWS DMS"], answer: 0, explain: "Redshift is a columnar data warehouse for OLAP workloads." },
      ],
    },
    {
      id: "b7",
      title: "Billing, pricing & support",
      summary: "Pricing fundamentals, Free Tier, Budgets, Cost Explorer, Organizations and support plans.",
      minutes: 20,
      videos: [{ id: "nCxlyvuaOfk", title: "Billing and Cost Tools: Budgets, Cost Explorer, Organizations", channel: "SyncEdge" }],
      content: `
<h2>How AWS pricing works</h2>
<p>Three fundamental drivers of cost: <strong>compute</strong>, <strong>storage</strong>, and <strong>outbound data transfer</strong>. Inbound data transfer into AWS is generally free; data leaving AWS to the internet, and between Regions, is charged.</p>
<ul>
  <li><strong>Pay as you go</strong> — no upfront commitment.</li>
  <li><strong>Save when you commit</strong> — Savings Plans, Reserved Instances.</li>
  <li><strong>Pay less with volume</strong> — tiered pricing (e.g. S3 gets cheaper per GB as you store more).</li>
</ul>

<h2>Free Tier</h2>
<p>New accounts receive Free Tier benefits (credits and/or limited free usage depending on when the account was created), plus some services have <em>always free</em> allowances (e.g. a monthly quota of Lambda requests and DynamoDB storage). Always check the current Free Tier page — terms change.</p>

<h2>Cost management tools</h2>
<dl>
  <dt>AWS Pricing Calculator</dt><dd>Estimate cost <em>before</em> you build.</dd>
  <dt>AWS Budgets</dt><dd>Set cost/usage thresholds and get alerts (email/SNS) — or even trigger actions. <strong>Create one on day one.</strong></dd>
  <dt>Cost Explorer</dt><dd>Visualise and forecast past and future spend, filter by service, tag or account.</dd>
  <dt>Cost and Usage Report (CUR) / Data Exports</dt><dd>The most detailed line-item billing data, delivered to S3.</dd>
  <dt>Cost allocation tags</dt><dd>Tag resources (e.g. <code>Project=web</code>) to break down costs.</dd>
  <dt>AWS Compute Optimizer & Trusted Advisor</dt><dd>Recommendations for right-sizing and idle resources.</dd>
</dl>

<h2>AWS Organizations & consolidated billing</h2>
<p>Group many accounts under one management account: one bill, shared volume discounts and Savings Plans, and central guardrails (Service Control Policies — advanced track).</p>

<h2>Support plans</h2>
<table>
  <tr><th>Plan</th><th>Highlights</th></tr>
  <tr><td>Basic</td><td>Free: docs, forums, core Trusted Advisor checks, AWS Health Dashboard</td></tr>
  <tr><td>Developer</td><td>Business-hours email access to support engineers</td></tr>
  <tr><td>Business</td><td>24/7 phone/chat, full Trusted Advisor, &lt;1 hour response for production down</td></tr>
  <tr><td>Enterprise On-Ramp</td><td>Pool of Technical Account Managers, &lt;30 min business-critical response</td></tr>
  <tr><td>Enterprise</td><td>Designated TAM, Concierge billing support, &lt;15 min business-critical response</td></tr>
</table>
<p class="muted">Plan names and features evolve — verify on the AWS Support plans page.</p>

<h2>Hands-on: monthly budget alert</h2>
<pre><code>aws budgets create-budget --account-id 123456789012 \\
  --budget '{"BudgetName":"monthly-10usd","BudgetLimit":{"Amount":"10","Unit":"USD"},"TimeUnit":"MONTHLY","BudgetType":"COST"}' \\
  --notifications-with-subscribers '[{"Notification":{"NotificationType":"ACTUAL","ComparisonOperator":"GREATER_THAN","Threshold":80},"Subscribers":[{"SubscriptionType":"EMAIL","Address":"you@example.com"}]}]'</code></pre>
`,
      quiz: [
        { q: "You want an email when monthly spend exceeds $50. Which service?", options: ["Cost Explorer", "AWS Budgets", "Pricing Calculator", "Trusted Advisor"], answer: 1, explain: "AWS Budgets sends alerts when thresholds are crossed." },
        { q: "Which is generally NOT charged?", options: ["Data transfer out to the internet", "Inbound data transfer into AWS", "EBS storage", "Running EC2 instances"], answer: 1, explain: "Data in is generally free; data out is charged." },
        { q: "Which feature lets multiple accounts share one bill and volume discounts?", options: ["IAM groups", "Consolidated billing in AWS Organizations", "Resource tags", "VPC peering"], answer: 1, explain: "Organizations provides consolidated billing across member accounts." },
      ],
    },
    {
      id: "b8",
      title: "Security & the shared responsibility model",
      summary: "Who secures what, plus core security services every practitioner should know.",
      minutes: 20,
      videos: [{ id: "U632-ND7dKQ", title: "AWS Compliance — The Shared Responsibility Model", channel: "Amazon Web Services" }],
      content: `
<h2>The shared responsibility model</h2>
<div class="split">
  <div class="split-col">
    <h3>AWS: security <em>of</em> the cloud</h3>
    <ul>
      <li>Physical data centers and hardware</li>
      <li>Global network infrastructure</li>
      <li>Hypervisor / virtualization layer</li>
      <li>Managed service software (e.g. the RDS engine, DynamoDB)</li>
    </ul>
  </div>
  <div class="split-col">
    <h3>You: security <em>in</em> the cloud</h3>
    <ul>
      <li>Your data and its classification</li>
      <li>IAM users, roles, permissions</li>
      <li>Guest OS patching on EC2</li>
      <li>Security groups, NACLs, network config</li>
      <li>Encryption choices, client- and server-side</li>
    </ul>
  </div>
</div>
<p>The line <strong>moves with the service</strong>: on EC2 (IaaS) you patch the OS; on RDS AWS patches the DB engine; on Lambda or S3 AWS manages almost everything except your code, data and access settings.</p>

<h2>Core security services</h2>
<table>
  <tr><th>Service</th><th>What it does</th></tr>
  <tr><td>AWS Shield</td><td>DDoS protection (Standard is automatic and free; Advanced is paid)</td></tr>
  <tr><td>AWS WAF</td><td>Web application firewall — block SQL injection, XSS, bad bots, by IP/geo</td></tr>
  <tr><td>Amazon GuardDuty</td><td>Intelligent threat detection from logs (CloudTrail, VPC Flow Logs, DNS)</td></tr>
  <tr><td>Amazon Inspector</td><td>Automated vulnerability scanning of EC2, container images, Lambda</td></tr>
  <tr><td>Amazon Macie</td><td>Discovers sensitive data (PII) in S3</td></tr>
  <tr><td>AWS Security Hub</td><td>Central dashboard of security findings and best-practice checks</td></tr>
  <tr><td>AWS KMS</td><td>Create and manage encryption keys</td></tr>
  <tr><td>AWS Secrets Manager</td><td>Store and rotate DB passwords, API keys</td></tr>
  <tr><td>AWS Artifact</td><td>Download AWS compliance reports (SOC, ISO, PCI)</td></tr>
  <tr><td>AWS CloudTrail</td><td>Records API calls — who did what, when</td></tr>
</table>

<h2>Security checklist for a new account</h2>
<ol>
  <li>MFA on the root user; no root access keys.</li>
  <li>Use IAM Identity Center or IAM roles; least privilege.</li>
  <li>Turn on CloudTrail (organization trail) and GuardDuty.</li>
  <li>Keep S3 Block Public Access enabled.</li>
  <li>Encrypt data at rest (KMS) and in transit (TLS).</li>
  <li>Create a billing budget — unexpected cost is often the first sign of compromise.</li>
</ol>
`,
      quiz: [
        { q: "Under the shared responsibility model, who patches the guest OS on an EC2 instance?", options: ["AWS", "The customer", "Both equally", "Nobody — it is automatic"], answer: 1, explain: "EC2 is IaaS; the customer manages the guest OS." },
        { q: "Which service detects threats by analysing CloudTrail, VPC Flow Logs and DNS logs?", options: ["Amazon Macie", "AWS WAF", "Amazon GuardDuty", "AWS Artifact"], answer: 2, explain: "GuardDuty is the managed threat-detection service." },
        { q: "Where can you download AWS's ISO and SOC compliance reports?", options: ["AWS Artifact", "AWS Config", "Trusted Advisor", "Security Hub"], answer: 0, explain: "AWS Artifact provides on-demand access to compliance reports." },
      ],
    },
  ],
};
