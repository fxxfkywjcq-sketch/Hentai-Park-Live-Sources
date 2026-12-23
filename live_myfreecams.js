Park.register({
  ...{
  "key": "live_myfreecams",
  "name": "MyFreeCams",
  "version": "0.1.0",
  "minAppVersion": "0.18.0",
  "type": "video",
  "category": "live",
  "language": "en",
  "description": "官网网页播放 · 搜索完整房间名直达（不检查在线状态）"
},
  homepage: 'https://www.myfreecams.com/', domains: ['myfreecams.com'], color: '#326D86',
  network: {mode:'auto', origin:'https://www.myfreecams.com'},
  idPattern:'^(home|room_[A-Za-z0-9_-]{1,64})$',
  defaultFeed:'directory', feeds:[{key:'directory',label:'直播大厅'}],
  item(id) {
    const home=id==='home';
    if (!home && !/^room_[A-Za-z0-9_-]{1,64}$/.test(id)) throw Park.error('NOT_FOUND','无效房间名');
    const user=id.slice(5);
    return {id,title:home?'MyFreeCams · 打开官网直播大厅':user,
      url:home?this.homepage:'https://www.myfreecams.com/#'+user,
      mediaKind:'video',cover:'',chapters:null};
  },
  async feed(key,req={}) {
    const page=Math.max(1,Math.floor(Number(req.page)||1));
    if(key==='directory') return {page,items:page===1?[this.item('home')]:[],hasNext:false};
     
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
    return {url:this.item(id).url,navigationDomains:['myfreecams.com']};
  }
});
