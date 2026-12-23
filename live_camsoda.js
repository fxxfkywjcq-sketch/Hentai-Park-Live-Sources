Park.register({
  ...{
  "key": "live_camsoda",
  "name": "CamSoda",
  "version": "0.1.0",
  "minAppVersion": "0.18.0",
  "type": "video",
  "category": "live",
  "language": "en",
  "description": "官网网页播放 · 搜索完整房间名直达（不检查在线状态）"
},
  homepage: 'https://www.camsoda.com/', domains: ['camsoda.com'], color: '#326D86',
  network: {mode:'auto', origin:'https://www.camsoda.com'},
  idPattern:'^(home|room_[A-Za-z0-9_-]{1,64})$',
  defaultFeed:'directory', feeds:[{key:'directory',label:'直播大厅'},{key:'online',label:'在线列表（实验）'}],
  item(id) {
    const home=id==='home';
    if (!home && !/^room_[A-Za-z0-9_-]{1,64}$/.test(id)) throw Park.error('NOT_FOUND','无效房间名');
    const user=id.slice(5);
    return {id,title:home?'CamSoda · 打开官网直播大厅':user,
      url:home?this.homepage:'https://www.camsoda.com/'+user,
      mediaKind:'video',cover:'',chapters:null};
  },
  async feed(key,req={}) {
    const page=Math.max(1,Math.floor(Number(req.page)||1));
    if(key==='directory') return {page,items:page===1?[this.item('home')]:[],hasNext:false};
    if(key==='online'){
      const response=this.http.ensureOk(await this.http.get('https://www.camsoda.com/api/v1/browse/react?gender-hide=&p='+page));
      const data=response.json(), rows=data?.userList;
      if(!Array.isArray(rows)) throw Park.error('PARSE','列表不可用，请打开直播大厅');
      const items=[];
      for(const row of rows){
        if(!/^[A-Za-z0-9_-]{1,64}$/.test(row?.username||'') || row.status && !['online','public'].includes(String(row.status).toLowerCase())) continue;
        const item=this.item('room_'+row.username);
        const cover=row.thumbUrl;
        if(typeof cover==='string' && cover.startsWith('https://')){
          try {const u=new URL(cover);if(!u.username&&!u.password&&!u.port&&u.hostname.endsWith('.camsoda.com'))item.cover=u.href;}catch(_){}
        }
        items.push(item);
      }
      return {page,items,hasNext:items.length>0 && rows.length>=30};
    }
    throw Park.error('CONFIG','未知列表');
  },
  async search(req={}) {
    const page=Number(req.page)||1,user=String(req.keyword||'').trim();
    return {page,items:page===1&&/^[A-Za-z0-9_-]{1,64}$/.test(user)?[this.item('room_'+user)]:[],hasNext:false};
  },
  async detail(id) {
    return {...this.item(id),description:'在官网网页中浏览。房间名直达不保证在线，站点可能要求验证。',authors:[],tags:[]};
  },
  async webVideo(id) {
    return {url:this.item(id).url,navigationDomains:['camsoda.com']};
  }
});
