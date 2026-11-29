/* Advanced track — AWS Certified Solutions Architect – Associate (SAA-C03) level. */
window.TRACKS = window.TRACKS || {};
window.TRACKS.advanced = {
  id: "advanced",
  title: "Advanced",
  subtitle: "Solutions Architect level",
  cert: "AWS Certified Solutions Architect – Associate (SAA-C03)",
  description:
    "For people comfortable with the basics. Design highly available, scalable, secure and cost-efficient architectures: load balancing, advanced networking, serverless, messaging, IaC, containers, security governance, observability and disaster recovery.",
  fullCourse: { id: "YDxTIgENyjw", title: "AWS Solutions Architect Associate SAA-C03 — full course", channel: "sthithapragna" },
  lessons: [
    {
      id: "a1",
      title: "High availability: Load Balancing & Auto Scaling",
      summary: "ALB vs NLB vs GWLB, target groups, health checks, Auto Scaling groups and scaling policies.",
      minutes: 35,
      videos: [{ id: "pYR9iFTbOLQ", title: "AWS ELB & Auto Scaling Tutorial (Hands-on Lab)", channel: "Cloud Guru" }],
      content: `
<h2>Why it matters</h2>
<p>A single instance is a single point of failure. The standard pattern is: <strong>Elastic Load Balancer across multiple AZs → Auto Scaling group of instances in private subnets</strong>. If an instance or a whole AZ fails, traffic moves to healthy targets and the ASG replaces capacity.</p>

<h2>Elastic Load Balancing types</h2>
<table>
  <tr><th>Type</th><th>Layer</th><th>Use when</th></tr>
  <tr><td>Application Load Balancer (ALB)</td><td>7 (HTTP/HTTPS/gRPC)</td><td>Path/host/header-based routing, microservices, containers, Lambda targets, WAF integration, OIDC auth</td></tr>
  <tr><td>Network Load Balancer (NLB)</td><td>4 (TCP/UDP/TLS)</td><td>Extreme performance, millions of req/s, static IP / Elastic IP per AZ, non-HTTP protocols, PrivateLink</td></tr>
  <tr><td>Gateway Load Balancer (GWLB)</td><td>3 (GENEVE)</td><td>Inserting third-party virtual appliances (firewalls, IDS) transparently</td></tr>
</table>
<ul>
  <li><strong>Target groups</strong> hold the targets (instances, IPs, Lambda) and define the <strong>health check</strong>.</li>
  <li><strong>Listeners</strong> + <strong>rules</strong> map incoming requests to target groups, e.g. <code>/api/*</code> → api-tg.</li>
  <li>Terminate TLS at the load balancer with a free certificate from <strong>AWS Certificate Manager (ACM)</strong>.</li>
  <li><strong>Cross-zone load balancing</strong> spreads requests evenly across all targets in all AZs (on by default for ALB).</li>
  <li><strong>Connection draining / deregistration delay</strong> lets in-flight requests finish before a target is removed.</li>
</ul>

<h2>Auto Scaling groups (ASG)</h2>
<ul>
  <li>Defined by a <strong>launch template</strong> (AMI, instance type, SG, user data) and <strong>min / desired / max</strong> capacity.</li>
  <li>Spans multiple subnets/AZs and rebalances across them.</li>
  <li>Uses ELB health checks to replace unhealthy instances automatically.</li>
</ul>
<h3>Scaling policies</h3>
<table>
  <tr><th>Policy</th><th>How it works</th></tr>
  <tr><td>Target tracking</td><td>"Keep average CPU at 50%" — simplest and usually best</td></tr>
  <tr><td>Step scaling</td><td>Add/remove N instances based on CloudWatch alarm breach size</td></tr>
  <tr><td>Scheduled</td><td>Known patterns, e.g. scale to 10 every weekday 08:00</td></tr>
  <tr><td>Predictive</td><td>ML forecasts load from history and scales ahead of time</td></tr>
</table>
<p>Mix <strong>On-Demand and Spot</strong> in one ASG with a <em>mixed instances policy</em> to cut cost while keeping a baseline.</p>

<h2>Hands-on: target-tracking policy</h2>
<pre><code>aws autoscaling put-scaling-policy \\
  --auto-scaling-group-name web-asg \\
  --policy-name cpu50 \\
  --policy-type TargetTrackingScaling \\
  --target-tracking-configuration '{
    "PredefinedMetricSpecification": {"PredefinedMetricType": "ASGAverageCPUUtilization"},
    "TargetValue": 50.0
  }'</code></pre>
<div class="callout tip"><strong>Design tip:</strong> keep instances <em>stateless</em> — store sessions in ElastiCache or DynamoDB and files in S3/EFS — so any instance can be terminated safely.</div>
`,
      quiz: [
        { q: "You need path-based routing (/images vs /api) to different services. Which load balancer?", options: ["Network Load Balancer", "Gateway Load Balancer", "Application Load Balancer", "Classic Load Balancer"], answer: 2, explain: "ALB operates at layer 7 and supports path/host-based routing." },
        { q: "A gaming app needs a static IP per AZ and very low latency for UDP traffic. Which load balancer?", options: ["ALB", "NLB", "GWLB", "CloudFront"], answer: 1, explain: "NLB supports UDP and static/Elastic IPs per AZ." },
        { q: "Which scaling policy is simplest for 'keep average CPU around 60%'?", options: ["Scheduled", "Step scaling", "Target tracking", "Manual"], answer: 2, explain: "Target tracking adjusts capacity to hold a metric at a target value." },
      ],
    },
    {
      id: "a2",
      title: "Advanced networking",
      summary: "Multi-AZ VPC design, VPC endpoints, peering, Transit Gateway, PrivateLink, hybrid connectivity, Route 53.",
      minutes: 40,
      videos: [
        { id: "yrvdUrq6pnE", title: "AWS VPC Tutorial — Public & Private Subnets, Routing, IGW & NAT", channel: "Cloud Guru" },
        { id: "MyVt-rHzGZM", title: "AWS Internet Gateway & NAT Gateway", channel: "Cyber x Cloud x Pro" },
      ],
      content: `
<h2>Production VPC design</h2>
<ul>
  <li>Pick a CIDR that won't overlap with on-prem or other VPCs (you'll want to connect them later).</li>
  <li>Use <strong>at least two AZs</strong>, with public, private-app and private-data subnet tiers in each.</li>
  <li>Put one <strong>NAT gateway per AZ</strong> to avoid cross-AZ dependency and data charges.</li>
  <li>Turn on <strong>VPC Flow Logs</strong> for troubleshooting and security analysis.</li>
</ul>

<h2>VPC endpoints — reach AWS services privately</h2>
<table>
  <tr><th>Type</th><th>Services</th><th>Notes</th></tr>
  <tr><td>Gateway endpoint</td><td>S3, DynamoDB</td><td>Free; added as a route-table entry</td></tr>
  <tr><td>Interface endpoint (PrivateLink)</td><td>Most other AWS services and your own/partner services</td><td>An ENI with private IP in your subnet; billed hourly + per GB</td></tr>
</table>
<p>Endpoints keep traffic on the AWS network and can remove the need for NAT for AWS API calls — saving money and tightening security. Endpoint policies restrict what can be accessed.</p>

<h2>Connecting VPCs</h2>
<table>
  <tr><th>Option</th><th>Characteristics</th></tr>
  <tr><td>VPC peering</td><td>1:1, non-transitive, no overlapping CIDRs, works cross-account and cross-Region. Gets messy beyond a handful of VPCs.</td></tr>
  <tr><td>AWS Transit Gateway</td><td>Hub-and-spoke router for thousands of VPCs and on-prem connections; transitive routing; route tables for segmentation.</td></tr>
  <tr><td>AWS PrivateLink</td><td>Expose a single service (behind an NLB) to consumer VPCs without full network connectivity; overlapping CIDRs OK.</td></tr>
  <tr><td>Amazon VPC Lattice</td><td>Application-layer service networking across VPCs/accounts with built-in auth.</td></tr>
</table>

<h2>Hybrid connectivity</h2>
<ul>
  <li><strong>Site-to-Site VPN</strong> — IPsec over the internet, quick to set up, two tunnels for redundancy.</li>
  <li><strong>Direct Connect (DX)</strong> — dedicated 1/10/100 Gbps private link; consistent latency; not encrypted by default (add MACsec or VPN over DX).</li>
  <li>Resilience pattern: DX as primary + VPN as backup, or two DX connections at separate locations.</li>
</ul>

<h2>Amazon Route 53</h2>
<p>Highly available DNS and domain registration. Routing policies:</p>
<ul>
  <li><strong>Simple</strong>, <strong>Weighted</strong> (canary/A-B), <strong>Latency-based</strong>, <strong>Failover</strong> (active-passive with health checks), <strong>Geolocation</strong>, <strong>Geoproximity</strong>, <strong>Multivalue answer</strong>, <strong>IP-based</strong>.</li>
  <li><strong>Alias records</strong> point to AWS resources (ALB, CloudFront, S3 website) — free queries and work at the zone apex.</li>
</ul>

<h2>Edge networking</h2>
<ul>
  <li><strong>CloudFront</strong> — CDN with caching, TLS, WAF, Origin Access Control for private S3 origins.</li>
  <li><strong>Global Accelerator</strong> — two static anycast IPs that route over the AWS backbone to the closest healthy endpoint; great for non-HTTP and fast regional failover.</li>
</ul>
`,
      quiz: [
        { q: "EC2 instances in a private subnet must access S3 without traversing the internet, at no extra hourly cost. What should you use?", options: ["NAT gateway", "Interface endpoint", "Gateway VPC endpoint for S3", "Internet gateway"], answer: 2, explain: "Gateway endpoints for S3 and DynamoDB are free and use route tables." },
        { q: "You must connect 40 VPCs and two on-prem sites with transitive routing. Best option?", options: ["Full mesh of VPC peering", "AWS Transit Gateway", "PrivateLink", "Internet gateway"], answer: 1, explain: "Transit Gateway is a scalable hub with transitive routing." },
        { q: "Which Route 53 policy sends users to the Region with the lowest network latency?", options: ["Weighted", "Geolocation", "Latency-based", "Simple"], answer: 2, explain: "Latency-based routing picks the Region with the lowest measured latency for the user." },
      ],
    },
    {
      id: "a3",
      title: "Serverless: Lambda, API Gateway & friends",
      summary: "Event-driven compute with Lambda, building APIs, Step Functions and serverless best practices.",
      minutes: 35,
      videos: [{ id: "INOeMtjeXUA", title: "Serverless Architecture using AWS Lambda, API Gateway and DynamoDB", channel: "Cloud Guru" }],
      content: `
<h2>AWS Lambda</h2>
<p>Run code without managing servers. You upload a function, AWS runs it in response to events, scales automatically, and bills per request plus compute duration (GB-seconds).</p>
<ul>
  <li>Runtimes: Node.js, Python, Java, .NET, Ruby, plus custom runtimes and container images (up to 10 GB).</li>
  <li>Memory 128 MB – 10,240 MB (CPU scales with memory); max timeout <strong>15 minutes</strong>.</li>
  <li>Permissions through an <strong>execution role</strong>.</li>
  <li>Invocation types: <em>synchronous</em> (API Gateway, SDK), <em>asynchronous</em> (S3, SNS, EventBridge — with retries and DLQ/destinations), <em>poll-based</em> event source mappings (SQS, Kinesis, DynamoDB Streams).</li>
  <li>Concurrency: reserved concurrency caps/guarantees a function's share; <strong>provisioned concurrency</strong> pre-warms environments to avoid cold starts. Java can also use SnapStart.</li>
</ul>
<pre><code># handler.py
import json

def lambda_handler(event, context):
    name = (event.get("queryStringParameters") or {}).get("name", "world")
    return {
        "statusCode": 200,
        "headers": {"Content-Type": "application/json"},
        "body": json.dumps({"message": f"Hello, {name}!"})
    }</code></pre>

<h2>Amazon API Gateway</h2>
<table>
  <tr><th>API type</th><th>When</th></tr>
  <tr><td>HTTP API</td><td>Cheaper, faster, simpler — JWT auth, Lambda/HTTP proxy. Default choice.</td></tr>
  <tr><td>REST API</td><td>Advanced features: usage plans & API keys, request validation/transformation, caching, WAF, private APIs.</td></tr>
  <tr><td>WebSocket API</td><td>Real-time two-way apps (chat, dashboards).</td></tr>
</table>
<p>Auth options: IAM, Amazon Cognito user pools, JWT authorizers, Lambda authorizers. Throttling protects back ends.</p>

<h2>Other serverless building blocks</h2>
<ul>
  <li><strong>AWS Step Functions</strong> — visual state machines to orchestrate Lambdas and 200+ services, with retries, branching and waits. Standard (long-running, exactly-once) vs Express (high-volume, short).</li>
  <li><strong>Amazon EventBridge</strong> — serverless event bus, rules, scheduler and Pipes.</li>
  <li><strong>DynamoDB</strong>, <strong>S3</strong>, <strong>SQS/SNS</strong>, <strong>Cognito</strong>, <strong>AppSync</strong> (GraphQL), <strong>Fargate</strong>.</li>
</ul>

<h2>A typical serverless web app</h2>
<pre class="diagram">Browser ──► CloudFront ──► S3 (static SPA)
   │
   └──► API Gateway (HTTP API + Cognito JWT)
            └──► Lambda ──► DynamoDB
                    └──► EventBridge ──► Lambda (async email, analytics)</pre>

<h2>Best practices</h2>
<ul>
  <li>Keep functions small and single-purpose; initialise SDK clients outside the handler to reuse connections.</li>
  <li>Use <strong>RDS Proxy</strong> when Lambdas talk to relational databases.</li>
  <li>Make handlers <strong>idempotent</strong> — async events can be delivered more than once.</li>
  <li>Deploy with IaC: AWS SAM, CDK, or Serverless Framework.</li>
</ul>
`,
      quiz: [
        { q: "What is the maximum execution time of a single Lambda invocation?", options: ["5 minutes", "15 minutes", "60 minutes", "Unlimited"], answer: 1, explain: "Lambda's maximum timeout is 15 minutes." },
        { q: "A Lambda-backed API suffers from cold-start latency on traffic spikes. What reduces this?", options: ["Increase timeout", "Provisioned concurrency", "Reserved concurrency of 0", "Use a larger S3 bucket"], answer: 1, explain: "Provisioned concurrency keeps execution environments initialised." },
        { q: "You need to orchestrate a multi-step workflow with retries, branching and human approval waits. Which service?", options: ["Amazon SQS", "AWS Step Functions", "Amazon SNS", "AWS Batch"], answer: 1, explain: "Step Functions coordinates multi-step workflows as state machines." },
      ],
    },
    {
      id: "a4",
      title: "Decoupling: SQS, SNS, EventBridge & Kinesis",
      summary: "Queues vs pub/sub vs event buses vs streams, and when to choose each.",
      minutes: 30,
      videos: [
        { id: "RoKAEzdcr7k", title: "AWS SQS vs SNS vs EventBridge — When to Use What?", channel: "Be A Better Dev" },
        { id: "mXk0MNjlO7A", title: "SNS vs SQS Comparison — practical example", channel: "Be A Better Dev" },
      ],
      content: `
<h2>Why decouple?</h2>
<p>Tightly coupled components fail together and scale together. Putting a message service between them lets producers and consumers scale, fail and deploy independently, and absorbs traffic spikes.</p>

<h2>Amazon SQS — queue</h2>
<ul>
  <li><strong>Pull-based</strong>: consumers poll for messages, process them, then delete them.</li>
  <li><strong>Standard</strong>: nearly unlimited throughput, at-least-once delivery, best-effort ordering.</li>
  <li><strong>FIFO</strong>: strict ordering within a message group, exactly-once processing, lower throughput (higher with high-throughput mode).</li>
  <li><strong>Visibility timeout</strong> hides a message while being processed; if not deleted in time, it reappears.</li>
  <li><strong>Dead-letter queue (DLQ)</strong> catches messages that repeatedly fail.</li>
  <li>Retention up to 14 days; long polling reduces empty responses and cost.</li>
  <li>Classic pattern: scale an ASG on <code>ApproximateNumberOfMessagesVisible</code> (or backlog per instance).</li>
</ul>

<h2>Amazon SNS — pub/sub</h2>
<ul>
  <li><strong>Push-based</strong>: publish once to a topic, SNS delivers to all subscribers (SQS, Lambda, HTTP, email, SMS, mobile push).</li>
  <li><strong>Fan-out</strong> pattern: SNS topic → multiple SQS queues so each consumer has its own durable buffer.</li>
  <li>Message filtering policies let subscribers receive only the messages they care about.</li>
</ul>

<h2>Amazon EventBridge — event bus</h2>
<ul>
  <li>Routes events using <strong>rules with content-based patterns</strong> to 20+ target types.</li>
  <li>Receives events from AWS services, SaaS partners and your own apps; schema registry; archive & replay.</li>
  <li><strong>EventBridge Scheduler</strong> for cron/one-off jobs; <strong>Pipes</strong> for point-to-point source → enrich → target.</li>
</ul>

<h2>Amazon Kinesis — streams</h2>
<ul>
  <li><strong>Kinesis Data Streams</strong>: real-time, ordered (per shard), replayable stream; multiple consumers read the same data. Retention 24 h up to 365 days.</li>
  <li><strong>Amazon Data Firehose</strong>: fully managed delivery of streaming data to S3, Redshift, OpenSearch, Splunk, with optional transformation. Near-real-time.</li>
  <li>For Apache Kafka compatibility, use <strong>Amazon MSK</strong>.</li>
</ul>

<h2>Choosing</h2>
<table>
  <tr><th>Need</th><th>Use</th></tr>
  <tr><td>Buffer work for a pool of workers, one consumer per message</td><td>SQS</td></tr>
  <tr><td>Strict ordering / no duplicates</td><td>SQS FIFO</td></tr>
  <tr><td>Broadcast one message to many subscribers</td><td>SNS (often + SQS fan-out)</td></tr>
  <tr><td>Route events by content between many services / SaaS</td><td>EventBridge</td></tr>
  <tr><td>High-volume real-time stream, replay, multiple readers</td><td>Kinesis Data Streams / MSK</td></tr>
  <tr><td>Load streaming data into S3/Redshift with no code</td><td>Data Firehose</td></tr>
</table>
`,
      quiz: [
        { q: "An order must be processed by billing, shipping and analytics independently, each with its own retry buffer. Which pattern?", options: ["One SQS queue shared by all", "SNS topic fanning out to three SQS queues", "Kinesis Firehose to S3", "Direct Lambda calls"], answer: 1, explain: "SNS → multiple SQS queues is the classic fan-out pattern." },
        { q: "Messages must be processed exactly once and in order per customer. Which service?", options: ["SQS Standard", "SQS FIFO with message group ID per customer", "SNS standard topic", "EventBridge default bus"], answer: 1, explain: "SQS FIFO guarantees ordering within a message group and deduplication." },
        { q: "You need to ingest clickstream data in real time and let several applications replay the last 7 days. Which service?", options: ["SQS", "SNS", "Kinesis Data Streams", "Step Functions"], answer: 2, explain: "Kinesis Data Streams supports multiple consumers and configurable retention for replay." },
      ],
    },
    {
      id: "a5",
      title: "Infrastructure as Code: CloudFormation & CDK",
      summary: "Templates, stacks, change sets, drift, StackSets, and higher-level CDK constructs.",
      minutes: 35,
      videos: [{ id: "KtjGle3X-Pg", title: "AWS CloudFormation Tutorial for Beginners — Full Course", channel: "Cloud Guru" }],
      content: `
<h2>Why Infrastructure as Code?</h2>
<p>Describe your infrastructure in version-controlled files, then let a tool create, update and delete it. You get <strong>repeatability</strong> (identical dev/stage/prod), <strong>review</strong> (pull requests for infra), <strong>rollback</strong>, and <strong>disaster recovery</strong> by redeploying.</p>

<h2>AWS CloudFormation</h2>
<ul>
  <li><strong>Template</strong> (YAML/JSON) → deployed as a <strong>stack</strong>.</li>
  <li>Sections: <code>Parameters</code>, <code>Mappings</code>, <code>Conditions</code>, <code>Resources</code> (required), <code>Outputs</code>.</li>
  <li>Intrinsic functions: <code>!Ref</code>, <code>!GetAtt</code>, <code>!Sub</code>, <code>!Join</code>, <code>!If</code>, <code>!ImportValue</code>.</li>
  <li><strong>Change sets</strong> preview what an update will do before you execute it.</li>
  <li><strong>Drift detection</strong> finds manual changes made outside CloudFormation.</li>
  <li><strong>StackSets</strong> deploy one template across many accounts and Regions.</li>
  <li>Failed updates <strong>roll back automatically</strong>; <code>DeletionPolicy: Retain/Snapshot</code> protects data.</li>
</ul>
<pre><code>AWSTemplateFormatVersion: "2010-09-09"
Description: Versioned, encrypted S3 bucket
Parameters:
  Env:
    Type: String
    AllowedValues: [dev, prod]
Resources:
  DataBucket:
    Type: AWS::S3::Bucket
    DeletionPolicy: Retain
    Properties:
      BucketName: !Sub "acme-data-\${Env}-\${AWS::AccountId}"
      VersioningConfiguration:
        Status: Enabled
      PublicAccessBlockConfiguration:
        BlockPublicAcls: true
        BlockPublicPolicy: true
        IgnorePublicAcls: true
        RestrictPublicBuckets: true
Outputs:
  BucketArn:
    Value: !GetAtt DataBucket.Arn</code></pre>
<pre><code>aws cloudformation deploy --template-file bucket.yaml \\
  --stack-name data-bucket-dev --parameter-overrides Env=dev</code></pre>

<h2>AWS CDK</h2>
<p>The Cloud Development Kit lets you define infrastructure in TypeScript, Python, Java, C# or Go. It <em>synthesises</em> to CloudFormation. High-level <strong>constructs</strong> encode best practices so a few lines create many resources.</p>
<pre><code>// TypeScript — lib/web-stack.ts
import * as cdk from "aws-cdk-lib";
import * as ecsPatterns from "aws-cdk-lib/aws-ecs-patterns";
import * as ecs from "aws-cdk-lib/aws-ecs";

export class WebStack extends cdk.Stack {
  constructor(scope: cdk.App, id: string) {
    super(scope, id);
    new ecsPatterns.ApplicationLoadBalancedFargateService(this, "Web", {
      taskImageOptions: { image: ecs.ContainerImage.fromRegistry("nginx") },
      desiredCount: 2,
      publicLoadBalancer: true,
    });
  }
}
// cdk deploy  →  VPC, ECS cluster, Fargate service, ALB, SGs, IAM roles</code></pre>

<h2>Other tools</h2>
<ul>
  <li><strong>AWS SAM</strong> — CloudFormation extension focused on serverless.</li>
  <li><strong>Terraform / OpenTofu</strong> — popular multi-cloud IaC with its own state.</li>
  <li><strong>AWS Service Catalog</strong> — publish approved templates for self-service.</li>
</ul>
<div class="callout tip"><strong>Practice:</strong> never click-ops in production. If it isn't in code, it doesn't exist.</div>
`,
      quiz: [
        { q: "You want to see exactly which resources will be replaced before updating a production stack. Use…", options: ["Drift detection", "Change sets", "StackSets", "Outputs"], answer: 1, explain: "Change sets preview the proposed changes before execution." },
        { q: "How do you deploy the same baseline template to 50 accounts in 3 Regions?", options: ["Nested stacks", "CloudFormation StackSets", "Change sets", "CDK context"], answer: 1, explain: "StackSets target multiple accounts and Regions from one operation." },
        { q: "What does AWS CDK produce when you run 'cdk synth'?", options: ["Terraform HCL", "A CloudFormation template", "A Docker image", "An AMI"], answer: 1, explain: "CDK synthesises CloudFormation templates." },
      ],
    },
    {
      id: "a6",
      title: "Containers: ECS, EKS, Fargate & ECR",
      summary: "Running containers on AWS — orchestrators, launch types and when to pick each.",
      minutes: 30,
      videos: [{ id: "aOZD7gsyxLM", title: "ECS vs. EKS vs. Fargate", channel: "Learn Cloud Solutions" }],
      content: `
<h2>The two decisions</h2>
<ol>
  <li><strong>Orchestrator</strong> — who schedules containers: <em>Amazon ECS</em> (AWS-native) or <em>Amazon EKS</em> (managed Kubernetes).</li>
  <li><strong>Compute</strong> — where they run: <em>AWS Fargate</em> (serverless, no nodes) or <em>EC2</em> instances you manage (more control, GPUs, cheaper at steady scale, Spot).</li>
</ol>

<h2>Amazon ECR</h2>
<p>Private container registry. Image scanning (basic or enhanced via Inspector), lifecycle policies to expire old images, cross-Region/cross-account replication.</p>
<pre><code>aws ecr get-login-password | docker login --username AWS --password-stdin 123456789012.dkr.ecr.eu-central-1.amazonaws.com
docker build -t web .
docker tag web:latest 123456789012.dkr.ecr.eu-central-1.amazonaws.com/web:1.0
docker push 123456789012.dkr.ecr.eu-central-1.amazonaws.com/web:1.0</code></pre>

<h2>Amazon ECS</h2>
<ul>
  <li><strong>Task definition</strong> — JSON blueprint: image, CPU/memory, ports, env vars, secrets, IAM <em>task role</em>.</li>
  <li><strong>Service</strong> — keeps N tasks running, integrates with ALB/NLB, rolling or blue/green deploys, service auto scaling.</li>
  <li><strong>Cluster</strong> — logical grouping; capacity providers mix Fargate, Fargate Spot and EC2.</li>
  <li>Simple, deeply integrated with AWS, no control-plane fee.</li>
</ul>

<h2>Amazon EKS</h2>
<ul>
  <li>Managed, conformant Kubernetes control plane across 3 AZs (hourly fee per cluster).</li>
  <li>Data plane: managed node groups, self-managed nodes, Fargate profiles, <strong>Karpenter</strong>, or <strong>EKS Auto Mode</strong> (AWS manages nodes, scaling and core add-ons).</li>
  <li>Choose when you need the Kubernetes ecosystem (Helm, operators), portability, or already have K8s skills.</li>
  <li>Pod-level IAM via <strong>EKS Pod Identity</strong> or IRSA.</li>
</ul>

<h2>Picking one</h2>
<table>
  <tr><th>Situation</th><th>Recommendation</th></tr>
  <tr><td>Small team, AWS-only, want simplicity</td><td>ECS on Fargate</td></tr>
  <tr><td>Kubernetes standard, multi-cloud, rich ecosystem</td><td>EKS (with Auto Mode or Karpenter)</td></tr>
  <tr><td>GPU, special instance types, steady high utilisation</td><td>ECS or EKS on EC2</td></tr>
  <tr><td>Just run a web container from source/image with minimum config</td><td>AWS App Runner</td></tr>
  <tr><td>Short event-driven tasks</td><td>Consider Lambda (container image)</td></tr>
</table>
`,
      quiz: [
        { q: "A team wants to run containers without managing servers or clusters of EC2 nodes. Which compute option?", options: ["EC2 launch type", "AWS Fargate", "Dedicated Hosts", "Elastic Beanstalk"], answer: 1, explain: "Fargate is serverless compute for containers on ECS and EKS." },
        { q: "Where should an ECS task get permissions to call DynamoDB?", options: ["The EC2 instance profile only", "An IAM task role", "Hard-coded access keys in the image", "An S3 bucket policy"], answer: 1, explain: "Task roles grant per-task, least-privilege AWS permissions." },
        { q: "Your company standardised on Kubernetes and Helm charts. Which orchestrator?", options: ["Amazon ECS", "Amazon EKS", "AWS Batch", "Lightsail"], answer: 1, explain: "EKS is managed Kubernetes." },
      ],
    },
    {
      id: "a7",
      title: "Security deep dive: KMS, policies & multi-account governance",
      summary: "Encryption with KMS, advanced IAM policy evaluation, Organizations, SCPs and Control Tower.",
      minutes: 40,
      videos: [
        { id: "SCZpW-3b5G0", title: "AWS KMS Explained — Encrypt and Protect Your Data", channel: "Cyber-Guardians" },
        { id: "mEO05mmbSms", title: "Enforce Preventive Guardrails Using Service Control Policies", channel: "Amazon Web Services" },
      ],
      content: `
<h2>Encryption with AWS KMS</h2>
<ul>
  <li>KMS manages <strong>keys</strong> backed by FIPS-validated HSMs; key material never leaves KMS unencrypted.</li>
  <li><strong>AWS managed keys</strong> (<code>aws/s3</code>, <code>aws/ebs</code>) vs <strong>customer managed keys</strong> (you control key policy, rotation, deletion) vs <strong>AWS owned keys</strong> (invisible to you).</li>
  <li><strong>Envelope encryption</strong>: KMS generates a data key; the data is encrypted locally with the data key; the data key is stored encrypted alongside the data.</li>
  <li>Every key has a <strong>key policy</strong> — the primary access control. IAM policies only work if the key policy allows the account to delegate.</li>
  <li>Automatic annual rotation (configurable) for symmetric customer managed keys. Every use is logged in CloudTrail.</li>
  <li><strong>Multi-Region keys</strong> for cross-Region encrypted replication; <strong>CloudHSM</strong> when you need single-tenant HSMs you fully control.</li>
</ul>
<p>Related: <strong>Secrets Manager</strong> (rotation for DB credentials), <strong>SSM Parameter Store</strong> (config & SecureString), <strong>ACM</strong> (TLS certificates).</p>

<h2>Advanced IAM</h2>
<h3>Policy types</h3>
<ul>
  <li><strong>Identity-based</strong> (on users/roles), <strong>resource-based</strong> (S3 bucket policy, KMS key policy, SQS policy), <strong>permissions boundaries</strong> (max permissions for an identity), <strong>session policies</strong>, <strong>SCPs/RCPs</strong> (organization-wide maximums).</li>
</ul>
<h3>Evaluation logic (single account)</h3>
<pre class="diagram">Explicit DENY anywhere? ──yes──► DENY
        │ no
Allowed by SCP/RCP?  ──no──► DENY
        │ yes
Allowed by resource-based OR identity-based policy
  (and within permissions boundary / session policy)? ──yes──► ALLOW
        │ no
      DENY (implicit)</pre>
<h3>Useful condition keys</h3>
<pre><code>{
  "Effect": "Deny",
  "Action": "s3:*",
  "Resource": ["arn:aws:s3:::finance-data", "arn:aws:s3:::finance-data/*"],
  "Condition": {
    "Bool": { "aws:SecureTransport": "false" }
  }
}</code></pre>
<p>Others: <code>aws:MultiFactorAuthPresent</code>, <code>aws:SourceIp</code>, <code>aws:SourceVpce</code>, <code>aws:PrincipalOrgID</code>, <code>aws:RequestedRegion</code>, <code>aws:PrincipalTag</code> (for ABAC).</p>

<h2>Multi-account strategy</h2>
<ul>
  <li><strong>AWS Organizations</strong> groups accounts into Organizational Units (OUs): e.g. <em>Security</em>, <em>Infrastructure</em>, <em>Workloads/Prod</em>, <em>Workloads/Dev</em>, <em>Sandbox</em>.</li>
  <li><strong>Service Control Policies (SCPs)</strong> set the <em>maximum</em> permissions for accounts in an OU — they never grant, only limit. They don't affect the management account.</li>
  <li><strong>Resource Control Policies (RCPs)</strong> set maximum permissions on resources (e.g. prevent S3 access from outside your org).</li>
  <li><strong>AWS Control Tower</strong> sets up a governed landing zone: log archive + audit accounts, guardrails (controls), Account Factory.</li>
  <li><strong>IAM Identity Center</strong> for workforce SSO into all accounts via permission sets.</li>
</ul>
<pre><code>// SCP: block use of any Region except two approved ones
{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "DenyOtherRegions",
    "Effect": "Deny",
    "NotAction": ["iam:*", "organizations:*", "sts:*", "cloudfront:*", "route53:*", "support:*"],
    "Resource": "*",
    "Condition": {
      "StringNotEquals": { "aws:RequestedRegion": ["eu-central-1", "eu-west-1"] }
    }
  }]
}</code></pre>

<h2>Detection & response</h2>
<p>Aggregate <strong>GuardDuty</strong>, <strong>Inspector</strong>, <strong>Macie</strong>, <strong>IAM Access Analyzer</strong> and <strong>Config</strong> findings into <strong>Security Hub</strong> with a delegated admin in the security account; automate responses with EventBridge + Lambda / SSM Automation. Use <strong>Amazon Detective</strong> for investigation.</p>
`,
      quiz: [
        { q: "An SCP denies ec2:TerminateInstances. An admin in a member account has AdministratorAccess. Can they terminate instances?", options: ["Yes, AdministratorAccess overrides SCPs", "No, SCPs limit maximum permissions in member accounts", "Only with MFA", "Only from the console"], answer: 1, explain: "SCPs restrict all principals in member accounts, including admins (but not the management account)." },
        { q: "Which mechanism is the primary access control for a KMS customer managed key?", options: ["Bucket policy", "Key policy", "Security group", "SCP"], answer: 1, explain: "Every KMS key has a key policy; IAM policies only apply if the key policy enables them." },
        { q: "How can you force all requests to an S3 bucket to use HTTPS?", options: ["Enable versioning", "Bucket policy denying when aws:SecureTransport is false", "Use a NAT gateway", "Enable Transfer Acceleration"], answer: 1, explain: "Denying requests where aws:SecureTransport is false enforces TLS." },
      ],
    },
    {
      id: "a8",
      title: "Observability: CloudWatch, CloudTrail, Config & X-Ray",
      summary: "Metrics, logs, alarms and dashboards; API auditing; configuration compliance; distributed tracing.",
      minutes: 30,
      videos: [{ id: "1IcqaAV5UBM", title: "Amazon CloudWatch and AWS CloudTrail Explained", channel: "Everything at Cloud" }],
      content: `
<h2>Four services, four questions</h2>
<table>
  <tr><th>Service</th><th>Answers the question</th></tr>
  <tr><td>Amazon CloudWatch</td><td><em>How is it performing?</em> — metrics, logs, alarms, dashboards</td></tr>
  <tr><td>AWS CloudTrail</td><td><em>Who did what, when, from where?</em> — API call audit log</td></tr>
  <tr><td>AWS Config</td><td><em>What does it look like now, and how has it changed? Is it compliant?</em></td></tr>
  <tr><td>AWS X-Ray / CloudWatch Application Signals</td><td><em>Where is the latency in this request path?</em> — distributed tracing</td></tr>
</table>

<h2>Amazon CloudWatch</h2>
<ul>
  <li><strong>Metrics</strong>: built-in for most services (EC2 CPU, ALB request count, Lambda errors). Memory and disk on EC2 need the <strong>CloudWatch agent</strong>. Custom metrics via <code>PutMetricData</code> or Embedded Metric Format.</li>
  <li><strong>Alarms</strong>: trigger SNS notifications, Auto Scaling, EC2 actions (reboot/recover); composite alarms reduce noise.</li>
  <li><strong>Logs</strong>: log groups/streams, retention settings, <strong>Logs Insights</strong> query language, metric filters, subscription filters to Lambda/Firehose/OpenSearch.</li>
  <li><strong>Dashboards</strong>, <strong>Synthetics</strong> canaries, <strong>RUM</strong>, <strong>Container Insights</strong>, <strong>Lambda Insights</strong>, anomaly detection.</li>
</ul>
<pre><code># Logs Insights: top 10 slowest Lambda invocations in the last hour
fields @timestamp, @requestId, @duration
| filter @type = "REPORT"
| sort @duration desc
| limit 10</code></pre>

<h2>AWS CloudTrail</h2>
<ul>
  <li>Event history: 90 days of management events, free, per Region.</li>
  <li>Create a <strong>trail</strong> (ideally an <em>organization trail</em>, all Regions) to deliver logs to S3 for long-term retention, optionally to CloudWatch Logs for alerting.</li>
  <li><strong>Management events</strong> (control plane: CreateBucket, RunInstances) vs <strong>data events</strong> (S3 GetObject, Lambda Invoke — extra cost) vs <strong>Insights events</strong> (unusual API activity).</li>
  <li>Enable <strong>log file validation</strong> and store logs in a separate, locked-down log-archive account.</li>
  <li><strong>CloudTrail Lake</strong> for SQL queries over events.</li>
</ul>

<h2>AWS Config</h2>
<ul>
  <li>Records resource configurations and relationships over time.</li>
  <li><strong>Config rules</strong> (managed or custom) evaluate compliance — e.g. "S3 buckets must block public access", "EBS volumes must be encrypted".</li>
  <li><strong>Remediation</strong> via SSM Automation documents; <strong>conformance packs</strong> bundle rules; aggregators give a multi-account view.</li>
</ul>

<h2>Tracing</h2>
<p>Instrument services with <strong>AWS Distro for OpenTelemetry (ADOT)</strong> or the X-Ray SDK to see a service map and per-segment latency across API Gateway → Lambda → DynamoDB, etc.</p>
<div class="callout tip"><strong>Exam tip:</strong> "Who deleted the security group?" → CloudTrail. "Alert when CPU &gt; 80%" → CloudWatch alarm. "Are all volumes encrypted?" → Config rule.</div>
`,
      quiz: [
        { q: "Security wants to know which IAM user deleted an S3 bucket yesterday. Which service?", options: ["CloudWatch Metrics", "AWS CloudTrail", "AWS X-Ray", "Trusted Advisor"], answer: 1, explain: "CloudTrail records API calls with identity, time and source IP." },
        { q: "You need to continuously check that all EBS volumes are encrypted and flag non-compliant ones. Which service?", options: ["AWS Config rules", "CloudWatch Logs", "CloudTrail Insights", "Amazon Inspector"], answer: 0, explain: "Config rules evaluate resource configurations for compliance." },
        { q: "EC2 memory utilisation does not appear in CloudWatch. Why?", options: ["Memory is never measurable", "It requires the CloudWatch agent", "It requires CloudTrail data events", "It requires X-Ray"], answer: 1, explain: "Memory and disk usage are OS-level metrics collected by the CloudWatch agent." },
      ],
    },
    {
      id: "a9",
      title: "Well-Architected Framework & disaster recovery",
      summary: "The six pillars, RPO/RTO, and the four DR strategies from backup to multi-site active/active.",
      minutes: 35,
      videos: [
        { id: "B7IL7AuOxFQ", title: "Disaster Recovery on AWS — RPO, RTO, DR Strategies", channel: "Peace Of Code" },
        { id: "dn4F15S4cNw", title: "Cloud DR Architecture: Backup, Pilot Light, Warm Standby, Active-Active", channel: "Go Cloud Architects" },
      ],
      content: `
<h2>The AWS Well-Architected Framework — six pillars</h2>
<table>
  <tr><th>Pillar</th><th>Key ideas</th></tr>
  <tr><td>Operational Excellence</td><td>IaC, small reversible changes, observability, runbooks, learn from failures</td></tr>
  <tr><td>Security</td><td>Strong identity foundation, traceability, defence in depth, encrypt everything, automate</td></tr>
  <tr><td>Reliability</td><td>Automatic recovery, scale horizontally, stop guessing capacity, test recovery procedures</td></tr>
  <tr><td>Performance Efficiency</td><td>Use managed/serverless services, go global, experiment, right-size</td></tr>
  <tr><td>Cost Optimization</td><td>Pay for what you use, measure, use commitment discounts and Spot, eliminate idle resources</td></tr>
  <tr><td>Sustainability</td><td>Maximise utilisation, use efficient hardware (e.g. Graviton), reduce data movement</td></tr>
</table>
<p>Use the free <strong>AWS Well-Architected Tool</strong> in the console to review a workload against these questions and track improvements. Specialised <em>lenses</em> exist for serverless, SaaS, ML, and more.</p>

<h2>RPO and RTO</h2>
<dl>
  <dt>RPO — Recovery Point Objective</dt><dd>How much data loss (in time) is acceptable. "We can lose at most 15 minutes of data."</dd>
  <dt>RTO — Recovery Time Objective</dt><dd>How long until service is restored. "We must be back up within 1 hour."</dd>
</dl>
<p>Lower RPO/RTO = higher cost and complexity. Agree on them with the business <em>before</em> designing.</p>

<h2>The four DR strategies</h2>
<table>
  <tr><th>Strategy</th><th>What runs in the DR Region</th><th>RPO / RTO</th><th>Cost</th></tr>
  <tr><td>Backup &amp; restore</td><td>Only backups (snapshots, S3 replicas); infra recreated with IaC on disaster</td><td>Hours</td><td>$</td></tr>
  <tr><td>Pilot light</td><td>Core data live-replicated (DB replica); app servers off or minimal, scaled up on failover</td><td>Tens of minutes</td><td>$$</td></tr>
  <tr><td>Warm standby</td><td>A scaled-down but fully functional copy of production, always running</td><td>Minutes</td><td>$$$</td></tr>
  <tr><td>Multi-site active/active</td><td>Full production in two or more Regions serving traffic simultaneously</td><td>Near zero</td><td>$$$$</td></tr>
</table>

<h2>AWS building blocks for DR</h2>
<ul>
  <li><strong>AWS Backup</strong> — central backup policies, cross-Region and cross-account copies, vault lock (WORM).</li>
  <li><strong>Aurora Global Database</strong>, <strong>DynamoDB global tables</strong>, <strong>RDS cross-Region read replicas</strong>, <strong>S3 Cross-Region Replication</strong>.</li>
  <li><strong>AWS Elastic Disaster Recovery (DRS)</strong> — continuous block-level replication of servers into AWS with fast recovery.</li>
  <li><strong>Route 53</strong> health checks + failover routing, <strong>Global Accelerator</strong>, <strong>Application Recovery Controller</strong> for controlled failover.</li>
  <li><strong>CloudFormation/CDK</strong> to recreate infrastructure identically.</li>
</ul>
<div class="callout warn"><strong>Untested DR is not DR.</strong> Run regular game days and use <strong>AWS Fault Injection Service</strong> to practise failure.</div>

<h2>Where to go next</h2>
<ul>
  <li>Take an official practice exam on <strong>AWS Skill Builder</strong>.</li>
  <li>Read the AWS Well-Architected whitepapers and the Reliability Pillar DR guidance.</li>
  <li>Build a project end-to-end: VPC + ALB + ASG + RDS Multi-AZ via CDK, then add a pilot-light Region.</li>
</ul>
`,
      quiz: [
        { q: "A business can tolerate a few hours of downtime and wants the lowest cost DR. Which strategy?", options: ["Multi-site active/active", "Warm standby", "Pilot light", "Backup & restore"], answer: 3, explain: "Backup & restore is cheapest and has the highest RPO/RTO." },
        { q: "RPO measures…", options: ["How long until the system is restored", "Maximum acceptable data loss measured in time", "Number of Regions used", "Cost of recovery"], answer: 1, explain: "RPO = how much data (time) you can afford to lose; RTO = how quickly you must recover." },
        { q: "Which Well-Architected pillar focuses on recovering from failures and scaling to meet demand?", options: ["Security", "Reliability", "Cost Optimization", "Sustainability"], answer: 1, explain: "The Reliability pillar covers recovery, scaling and change management." },
      ],
    },
  ],
};
