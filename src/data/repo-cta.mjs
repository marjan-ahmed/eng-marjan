// The "Star on GitHub" prompt in the footer. Off unless site.json sets repoCta to true,
// so portfolios made from the template don't advertise someone else's repo.
import {loadConfig} from './config.mjs';

export function repoCta(site){
 if(site?.repoCta!==true)return null;
 const repo='https://github.com/'+loadConfig().repository;
 return {text:'Open source. If it helps, a star lets others find it.',star:repo,fork:repo+'/fork',template:repo+'/generate'};
}
