import {Router} from 'express'; import {requireAuth} from '../middleware/auth.js'; import {ok,fail} from '../utils/response.js'; import {User} from '../models/User.js';
const router=Router(); router.use(requireAuth);
router.get('/profile',(req,res)=>ok(res,{user:req.user}));
router.patch('/profile',async(req,res,next)=>{try{const allowed=['name','university','department'];const update={};for(const k of allowed)if(typeof req.body[k]==='string')update[k]=req.body[k].trim();const user=await User.findByIdAndUpdate(req.user.id,{$set:update},{new:true,runValidators:true}).select('-passwordHash');ok(res,{user},'Profile updated')}catch(e){next(e)}});
router.get('/:id',async(req,res,next)=>{try{const user=await User.findById(req.params.id).select('name username university department rating problemsSolved wins losses draws');if(!user)return fail(res,'User not found',404,'NOT_FOUND');ok(res,{user})}catch(e){next(e)}});
export default router;
