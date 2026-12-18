import fs from "node:fs";
const config=JSON.parse(fs.readFileSync(new URL("config.json",import.meta.url),"utf8").replace(/^\uFEFF/,""));
const token=process.env.GITHUB_TOKEN;
if(!token){console.log("No GITHUB_TOKEN; leaving cards in awaiting-data mode.");process.exit(0);}
const query=`query($login:String!){user(login:$login){
 repositories(first:100,privacy:PUBLIC,ownerAffiliations:OWNER,orderBy:{field:UPDATED_AT,direction:DESC}){totalCount nodes{stargazerCount languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}
 contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
}}`;
const response=await fetch("https://api.github.com/graphql",{method:"POST",headers:{authorization:"Bearer "+token,"content-type":"application/json","user-agent":"profile-card-generator"},body:JSON.stringify({query,variables:{login:config.username}})});
if(!response.ok)throw new Error("GitHub GraphQL request failed: "+response.status);
const result=await response.json();
if(result.errors?.length||!result.data?.user)throw new Error("GitHub GraphQL data unavailable; existing cards preserved.");
const user=result.data.user,c=user.contributionsCollection,calendar=c.contributionCalendar;
const languages=new Map();let stars=0;
for(const repo of user.repositories.nodes){stars+=repo.stargazerCount;for(const edge of repo.languages.edges)languages.set(edge.node.name,(languages.get(edge.node.name)||0)+edge.size)}
const output={commits:c.totalCommitContributions,prs:c.totalPullRequestContributions,issues:c.totalIssueContributions,repos:user.repositories.totalCount,stars,total:calendar.totalContributions,days:calendar.weeks.flatMap(w=>w.contributionDays.map(d=>({date:d.date,count:d.contributionCount}))),languages:[...languages].sort((a,b)=>b[1]-a[1])};
fs.writeFileSync(new URL("data.json",import.meta.url),JSON.stringify(output,null,2));
