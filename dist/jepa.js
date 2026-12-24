'use strict';

{
  const {note, node, edge, entry, block, attach} = CatalogEvidence;
  const jSources = [
    source('proposal','A Path Towards Autonomous Machine Intelligence','Yann LeCun','27 Jun 2022','https://openreview.net/forum?id=BZ5a1r-kVsf','Position paper proposing joint embeddings, hierarchical world models and an optional latent variable for uncertainty.'),
    source('ijepa','Self-Supervised Learning from Images with a Joint-Embedding Predictive Architecture','Assran et al.','19 Jan 2023 · CVPR 2023','https://openaccess.thecvf.com/content/CVPR2023/html/Assran_Self-Supervised_Learning_From_Images_With_a_Joint-Embedding_Predictive_Architecture_CVPR_2023_paper.html','Published I-JEPA paper. Section 3 defines the image masking, squared-distance paper objective and EMA target.'),
    source('ij-code','I-JEPA implementation','Meta FAIR','2023 · archived 2024','https://github.com/facebookresearch/ijepa/blob/main/src/train.py','Official PyTorch training source. It normalizes teacher features and calls SmoothL1. Review the repository license for reuse.'),
    source('vjepa','Revisiting Feature Prediction for Learning Visual Representations from Video','Bardes et al.','2024 · TMLR','https://arxiv.org/abs/2404.08471','Original V-JEPA video feature masks and frozen-feature evaluation.'),
    source('v1-code','V-JEPA implementation and models','Meta FAIR','2024','https://github.com/facebookresearch/jepa','Video feature pretraining, frozen probes and research checkpoints. Repository lists CC BY-NC 4.0.'),
    source('vjepa2','V-JEPA 2: Self-Supervised Video Models Enable Understanding, Prediction and Planning','Assran et al.','11 Jun 2025','https://arxiv.org/abs/2506.09985','Video pretraining, downstream probes and a separate V-JEPA 2-AC stage with observed robot actions. See sections 2–3.'),
    source('v2-code','V-JEPA 2 and 2.1 code, checkpoints and probes','Meta FAIR','2025–26','https://github.com/facebookresearch/vjepa2','Official checkpoints, preprocessing interfaces, public training configurations and license notices.'),
    source('v2-notebook','V-JEPA 2 video inference notebook','Meta FAIR','2025–26','https://github.com/facebookresearch/vjepa2/blob/main/vjepa2_demo.ipynb','Official walkthrough of the video feature workflow. Check the 2.1 checkpoint entry and compatible preprocessing in the repository.'),
    source('vjepa21','V-JEPA 2.1: Unlocking Dense Features in Video Self-Supervised Learning','Mur-Labadia et al.','15 Mar 2026 · first preprint','https://arxiv.org/abs/2603.14482','Dense visible and masked supervision, intermediate-layer supervision and modality-specific tokenization.'),
    source('lejepa','LeJEPA: Provable and Scalable Self-Supervised Learning Without the Heuristics','Balestriero and LeCun','11 Nov 2025 · first preprint','https://arxiv.org/abs/2511.08544','Predictive learning with a distribution regularizer called SIGReg. Includes optimization results and conditional theoretical claims.'),
    source('lej-code','LeJEPA public implementation','GalilAI Group','2025–26','https://github.com/galilai-group/lejepa','Author implementation and experiments. Top-level license is CC BY-NC 4.0.'),
    source('lewm','LeWorldModel: Stable End-to-End Joint-Embedding Predictive Architecture from Pixels','Maes et al.','13 Mar 2026 · first preprint','https://arxiv.org/abs/2603.19312','Compact next-latent action world model using prediction and Gaussian regularization. Speed results refer to evaluated baselines.'),
    source('lewm-code','LeWorldModel implementation','Maes et al.','2026','https://github.com/lucas-maes/le-wm','Public MIT-licensed model code, simulator examples, datasets and checkpoints. Dataset and environment terms are separate.'),
    source('wm','What Drives Success in Physical Planning with Joint-Embedding Predictive World Models?','Terver et al.','30 Dec 2025 · first preprint','https://arxiv.org/abs/2512.24497','Controlled comparisons of representation, objective and planning choices in navigation and manipulation.'),
    source('wm-code','JEPA World Models implementation','Meta FAIR','2025–26','https://github.com/facebookresearch/jepa-wms','Public implementation, configuration, data and checkpoints for the ablation study.'),
    source('tjepa','T-JEPA: Augmentation-Free Self-Supervised Learning for Tabular Data','Thimonier et al.','7 Oct 2024 · first preprint','https://arxiv.org/abs/2410.05016','Learns to predict embeddings of column subsets from other columns in the same row.'),
    source('tj-code','T-JEPA training and benchmark configurations','T-JEPA authors','2024–26','https://github.com/jose-melo/t-jepa','Author implementation with tabular benchmark examples. Follow the applicable code and dataset terms.'),
    source('robjepa','RoboJEPA: Scaling Robotic Latent World Models','Zholus et al.','7 Oct 2026 · first preprint','https://arxiv.org/abs/2610.10515','Multi-embodiment latent dynamics using frozen V-JEPA 2.1 features. The parameter sweep concerns the predictor.'),
    source('lajepa','La-JEPA: Compact Robot Policies with Latent World Modeling','Clémente et al.','5 Nov 2026 · first preprint','https://arxiv.org/abs/2611.08156','Predicts future latents and actions in training, emits actions at inference in the evaluated policy.'),
    source('intact','INTACT-JEPA implementation and experiments','INTACT authors','2026','https://github.com/zju3dv/INTACT-JEPA','Author code and experiments on a learned intent-to-action actor and a planning baseline.'),
    source('sadl','SADL: On the Demand-Supply Geometry of Representation Collapse','Sun et al.','16 Nov 2026 · first preprint','https://arxiv.org/abs/2611.21596','Experiments on encoder collapse and a regularizer that compares representation variation across encoder and projector.'),
    source('ranking','Do Latent World Models Really Select the Right Actions?','Zhang and Li','24 Nov 2026 · preprint revision','https://arxiv.org/abs/2609.05461','Independent study checking whether the planner score actually ranks successful candidate trajectories.'),
    source('intact-zero','INTACT-Zero demonstration','INTACT-Zero project team','Dec 2026','https://roboparty.github.io/INTACT-Zero/','Author demonstrations of simulation-to-real bimanual manipulation. A project demo has different evidentiary weight from a benchmark.'),
    source('post-control','Post-training World Models for Control','Capuano et al.','17 Dec 2026 · preprint','https://arxiv.org/abs/2612.29520','Studies a post-training objective for control performance after standard dynamics learning.'),
    source('roll','Roll-JEPA: Compressing the World Without Losing Control','Yang et al.','22 Dec 2026 · first preprint','https://arxiv.org/abs/2612.37438','Very recent report of a compact policy with complementary feature prediction and action supervision. Simulation results are preliminary.'),
    source('badas','BADAS 3 open-weight release','Empiric Earth','2 Dec 2026','https://empiricearth.com/press-releases/badas-3-open-weights','Company announcement of a driving-domain video model with downloadable weights and linked technical report.'),
    source('badas-model','BADAS 3.0 model card and experiment links','Empiric Earth','Dec 2026','https://huggingface.co/empiricearth/badas-3.0','Model card records training domain, outputs, release terms and links to author benchmarks.'),
    source('demo','V-JEPA 2 official project and demonstrations','Meta FAIR','Jun 2025','https://ai.meta.com/research/vjepa','Official visual prediction and robot planning examples, presented on the authors’ site.')
  ];
  const sourceTypes = Object.fromEntries(jSources.map(item => [item.id, item.date.includes('preprint') || item.id === 'vjepa2' ? 'Preprint · author results' : 'Author project']));
  Object.assign(sourceTypes, {
    proposal:'Position paper', ijepa:'Peer-reviewed conference paper', vjepa:'Peer-reviewed journal paper',
    'ij-code':'Official training code', 'v1-code':'Official code', 'v2-code':'Official release and code',
    'lej-code':'Author code', 'lewm-code':'Author code', 'wm-code':'Author code', 'tj-code':'Author code',
    badas:'Company release', 'badas-model':'Released weights and model card', 'intact-zero':'Author demonstration', demo:'Author demonstration',
    ranking:'Independent preprint'
  });

  const jepa = {
    ...asOf, id:'jepa', label:'JEPA architecture', title:'JEPA architecture',
    dek:'How models learn by predicting features, what changes from I-JEPA to V-JEPA 2.1, and where latent world models work in practice.',
    canvas:{width:1368,height:1410}, sources:jSources, sourceTypes, media:[], outlooks:[],
    facts:[
      fact('representation','Latent targets','Learning a representation by prediction','The context branch and target branch encode related observations. A predictor estimates the target representation from the context and target-position information.','proposal','ijepa'),
      fact('robot-data','<62 hours','DROID robot video for V-JEPA 2-AC','The separate action-conditioned stage uses recorded robot actions and state alongside clips, after a much larger action-free pretraining stage.','vjepa2'),
      fact('resolution','80M–2B','Parameters across V-JEPA 2.1 encoder checkpoints','The official release spans distilled 80M and 300M variants and larger 1B and 2B encoders. End-to-end memory also depends on frames, precision and activations.','vjepa21','v2-code'),
      fact('anti-collapse','SIGReg','A different recipe for avoiding constant embeddings','LeJEPA adds a regularizer on the distribution of embeddings. Its training recipe does not use an EMA teacher or target stop-gradient.','lejepa'),
      fact('rollout','Goal image','A test of action-conditioned prediction','Roll candidate controls through a learned latent model, compare imagined outcomes with the goal embedding and replan after observing an actual outcome.','vjepa2','ranking')
    ],
    charts:[
      {id:'ssv2',title:'Motion recognition, Something-Something V2',unit:'% top-1 accuracy',suffix:'%',digits:1,max:100,
        period:'Author reports, 2024–26',denominator:'SSv2 classification examples in each published evaluation',
        caveat:'These report the same metric and benchmark. Data, encoder sizes and probe settings vary by paper. This is a cross-paper reference, not an ablation.',
        sources:['vjepa','vjepa2','vjepa21'],points:[point('V-JEPA',72.2),point('V-JEPA 2',77.3),point('V-JEPA 2.1',77.7)]},
      {id:'epic',title:'Action anticipation, EPIC-KITCHENS-100',unit:'% Recall@5',suffix:'%',digits:1,max:100,
        period:'Author reports, 2025–26',denominator:'EPIC-KITCHENS-100 action anticipation evaluation',
        caveat:'Recall@5 is specific to this task. Encoder, pretraining data and evaluation recipe differ between papers.',
        sources:['vjepa2','vjepa21'],points:[point('V-JEPA 2',39.7),point('V-JEPA 2.1',40.8)]}
    ],
    panels:[
      panel('signals','What JEPA learns','facts',[735,17,615,270],370,['representation','robot-data','resolution','anti-collapse','rollout']),
      panel('benchmarks','Reported benchmark results','chart',[20,865,475,274],370,['ssv2','epic']),
      panel('sources','Source register','sources',[290,150,840,540],540,jSources.map(item => item.id),true)
    ],
    replay:['signals','benchmarks','sources'],
    readingOrder:['signals','architecture','train-loop','objectives','implementation','variants','milestones','planning','benchmarks','practice','sources'],
    depth:{
      chart:{
        ssv2:[note(3,'What top-1 measures','The probe must assign the correct class as its highest-scoring answer. A good motion classifier can be useful independently of any action planner.','vjepa2','vjepa21'),
          note(4,'Cross-paper comparison','The first V-JEPA report uses a frozen ViT-H/16 backbone. Later releases use different models, training mixes and probe setups. The decimal difference cannot isolate any individual algorithm change.','vjepa','vjepa2','vjepa21'),
          note(5,'Dense feature benchmarks','The V-JEPA 2.1 paper also evaluates depth and object interaction. Each task has its own metric and protocol, so evaluate the one that matches the downstream use.','vjepa21')],
        epic:[note(3,'What anticipation measures','The probe gets earlier visual context and predicts an upcoming action. Recall@5 credits a matching action among the first five guesses.','vjepa2','vjepa21'),
          note(4,'Keep the denominator attached','The numbers belong to the published EPIC-KITCHENS-100 action-anticipation protocol and should be read alongside the authors’ model and probe choices.','vjepa2','vjepa21'),
          note(5,'Action anticipation versus control','A video model can anticipate an action label without being able to predict what happens when a specific robot command is issued. The V-JEPA 2 paper evaluates that second task using an action-conditioned stage.','vjepa2')]
      },
      facts:{
        representation:[note(3,'Why features','The predictor can focus on regularities preserved by the target encoder. The target chosen by training determines which details remain available.','proposal','ijepa'),note(5,'Check the transfer task','A representation that helps classify objects can still miss a grasp-relevant orientation or a small contact change. Evaluate the downstream output directly.','vjepa21','ranking')],
        'robot-data':[note(3,'Two datasets, different roles','Large-scale video pretraining uses more than a million hours of internet video along with images. The robot stage uses a subset of DROID with state and actions, with less than 62 hours of robot videos.','vjepa2'),note(5,'Scope of zero-shot','The robot experiments tested transfer to particular new environments with goal images after the action predictor had been trained. Report task-level success rather than pooling reaches and grasps.','vjepa2','v2-code')],
        resolution:[note(3,'A practical entry point','Try the official ViT-Base 384 checkpoint with the documented preprocessor and a short owned clip. Start with feature extraction and record the observed output shape.','v2-code'),note(5,'Dense training and small checkpoints','Dense supervision and intermediate targets are parts of the training recipe. The 80M and 300M options are distilled from larger pretrained models.','vjepa21','v2-code')],
        'anti-collapse':[note(3,'Why collapse matters','If every input maps to the same point and the predictor repeats that point, predictive loss can be zero while all useful distinctions disappear.','lejepa'),note(5,'Geometry and semantics','Inspect feature variance or effective rank alongside downstream accuracy. Distribution regularity alone does not measure preservation of task-critical state.','lejepa','sadl')],
        rollout:[note(3,'Plan with an embedding','Encode the goal image and score candidate rollouts by distance in latent space. Carry out a short prefix and observe again.','vjepa2'),note(5,'Evaluate the score itself','An independent preprint tests whether lower latent energy identifies genuinely successful candidates on released models. Its results motivate separate evaluation of ranking and aggregate task success.','ranking')]
      },
      media:{}, outlook:{},
      sources:[
        note(3,'Primary records','Use the published I-JEPA paper for its objective and the implementation for defaults. The two record different choices for regression.','ijepa','ij-code'),
        note(4,'Release evidence','The V-JEPA 2 repository identifies what code and weights are available. The December results include preprints, a model release and a project demonstration.','v2-code','roll','badas-model','intact-zero'),
        note(5,'Experimental evidence','Compare actual datasets, splits, probes and action interfaces. A repository, an author demonstration and an independent candidate-ranking test support different claims.','wm','wm-code','ranking')
      ], timeline:[]
    },
    synthesis:[
      {needs:{architecture:2},text:'A JEPA learns to predict selected target features from context. I-JEPA and V-JEPA learn visual features with a detached EMA target, while LeJEPA uses explicit distribution regularization.',sources:['ijepa','vjepa','lejepa']},
      {needs:{planning:2},text:'The action-conditioned V-JEPA 2 stage trains with recorded robot controls. How well the learned score ranks actions and transfers to new settings remains an empirical question.',sources:['vjepa2','ranking']},
      {needs:{milestones:3,practice:3},text:'Recent work explores smaller predictors, alternative collapse controls and specialized deployments. Released weights and papers give concrete starting points for verification.',sources:['lajepa','sadl','roll','badas-model']}
    ]
  };

  const image = ['ijepa','ij-code'];
  const video = ['vjepa','vjepa2'];
  const dense = ['vjepa21','v2-code'];
  const control = ['vjepa2'];
  const diagram = {
    id:'architecture', intent:'dependencies', title:'From context to target embeddings', key:'Predict a feature, then compare it with a target feature',
    summary:'I-JEPA training uses a context encoder, target encoder and predictor. Expand to see how the target is built, how the teacher updates and where video reuse branches off.',
    sources:['ijepa','ij-code','vjepa','vjepa2','vjepa21','v2-code','lejepa'],
    data:{alternative:'The context encoder receives visible patches. Its predictor receives target-position queries. A teacher encodes the full image and supplies detached target features, which the training loss compares with the predicted features. The teacher tracks the online encoder by EMA. Feature extraction and action-conditioned prediction are downstream branches.',
      groups:[{id:'online',label:'Online path · forward computation and gradients',at:2,sources:image},
        {id:'teacher',label:'Teacher path · targets for the loss',at:2,sources:image},
        {id:'uses',label:'Reuse after visual pretraining',at:4,sources:['vjepa','vjepa2','v2-code']}],
      nodes:[
        node('visible','Visible patches','input',2,0,0,'The mask leaves a spatially distributed subset of the image available to the online encoder.',image,'online'),
        node('online','Context encoder','module',2,1,0,'The trainable encoder turns visible patches into contextual tokens. For B observations, |C| visible positions and width D, its output is shaped [B, |C|, D].',image,'online'),
        node('predictor','Predictor','module',2,2,0,'The predictor estimates one latent token per requested target position, conditioned on context embeddings and target-position queries.',image,'online'),
        node('loss','Feature loss','objective',2,3,0,'The loss compares predictions with detached teacher features. I-JEPA’s paper uses squared feature distance. Its released training code instead applies SmoothL1 to normalized teacher features.',image,'online'),
        node('target','Target encoder','module',2,2,1,'The teacher encodes the full image to contextualized patch tokens before selection. The optimizer does not backpropagate through these teacher outputs.',image,'teacher'),
        node('unmasked','Full image','input',3,0,1,'The same training image reaches the target encoder intact so target patches inherit broader context.',image,'teacher'),
        node('target-gather','Gather target positions','module',3,3,1,'Gather features at sampled target coordinates after teacher encoding. The reference at a location can incorporate surrounding image content.',image,'teacher'),
        node('queries','Target-position queries','input',4,4,0,'Learned mask tokens plus position information tell the predictor which embeddings to predict, without giving it target pixels.',image,'online'),
        node('ema','EMA teacher update','annotation',4,1,1,'After the optimizer updates online parameters, an exponential moving average updates teacher weights. Stop-gradient governs backpropagation; EMA governs the later parameter update.',image,'teacher'),
        node('extract','Unmasked feature extraction','output',4,1,2,'For inference focused on features, pass a full observation to the learned encoder and pool or retain its tokens for a probe. The training loss and teacher branch are not needed for that use.',video,'uses'),
        node('dense','Dense video features','output',5,2,2,'V-JEPA 2.1 is a related pretraining recipe. It supervises visible and masked positions and intermediate layers, with image and video tokenizers feeding the shared encoder.',dense,'uses'),
        node('ac','Action-conditioned predictor','output',5,3,2,'V-JEPA 2-AC adds a distinct dynamics predictor over frozen V-JEPA 2 features. It learns from video paired with recorded controls and state.',control,'uses')
      ],edges:[
        edge('visible-online','visible','online','Visible tokens','data',2,...image),
        edge('online-predictor','online','predictor','Context embeddings','data',2,...image),
        edge('predictor-loss','predictor','loss','Predicted target features','data',2,...image),
        edge('target-loss','target','loss','Detached reference features · overview','target',2,...image),
        edge('unmasked-target','unmasked','target','Encode all patches','data',3,...image),
        edge('target-selection','target','target-gather','Select from teacher features','target',3,...image),
        edge('selection-loss','target-gather','loss','Gathered target features','target',3,...image),
        edge('positions-predictor','queries','predictor','Condition on position','data',4,...image),
        edge('online-ema','online','ema','Read updated online weights','update',4,...image),
        edge('ema-target','ema','target','Blend parameters','update',4,...image),
        edge('online-extract','online','extract','Reuse analogous pretrained visual encoder','optional',4,...video),
        edge('online-dense','online','dense','Related video training recipe','optional',5,...dense),
        edge('extract-ac','extract','ac','Use a frozen V-JEPA 2 encoder with recorded state and actions','optional',5,...control)
      ]},
    notes:[
      note(3,'What the model predicts','The teacher representation is the training target. The target encoder sees the full observation, so target tokens can carry context from outside the masked patch.','ijepa','vjepa'),
      note(4,'Two mechanisms for a teacher','Stop-gradient prevents derivatives from entering the target encoder through the regression loss. EMA is a separate assignment made after updating the context encoder and predictor.','ijepa','ij-code','vjepa2'),
      note(5,'Architecture boundaries','The core diagram shows I-JEPA and the dashed branches show related video uses. Feature extraction can omit the predictor. V-JEPA 2-AC trains an additional predictor, while LeJEPA uses a separate anti-collapse recipe with no EMA teacher.','vjepa','vjepa2','vjepa21','lejepa')
    ]
  };

  const training = {
    id:'train-loop',intent:'procedure',title:'A masked training iteration',key:'Mask → predict → compare → update',
    summary:'One iteration follows the teacher-based masked recipe used by I-JEPA and the original V-JEPA family. The distance and masking strategy depend on the variant.',
    sources:['ijepa','ij-code','vjepa','vjepa2','vjepa21','lejepa','sadl'],
    data:{groups:[],alternative:'Sample an observation and masks. Encode context and full target, predict features, compute the masked distance, backpropagate through trainable paths and update the teacher by EMA. Inspect held-out feature quality before choosing checkpoints.',
      nodes:[
        node('sample','Sample and mask','start',2,0,0,'Sample a full image or clip and choose context and target positions. Spatial blocks and spatiotemporal masks differ by model.',['ijepa','vjepa']),
        node('guess','Predict target features','step',2,1,0,'Encode visible tokens, and pass them and target-position queries to the predictor.',['ijepa','vjepa']),
        node('compare','Compare to target','step',2,2,0,'Use the variant’s loss on prediction and matching teacher features. For V-JEPA 2, the paper uses L1 masked feature distance.',['ijepa','ij-code','vjepa2']),
        node('update','Update trainable paths','step',2,2,1,'Backpropagate through the online encoder and predictor. Keep the target branch detached from the regression objective.',['ijepa','ij-code','vjepa2']),
        node('gather','Encode full target','step',3,1,1,'Run the teacher on the unmasked input, detach the result and gather supervised positions.',['ijepa','vjepa2']),
        node('assign-ema','Update teacher by EMA','step',4,2,2,'Update teacher parameters once online weights have stepped. Use the chosen training schedule for momentum.',['ij-code','vjepa2']),
        node('quality','Checkpoint quality?','decision',5,1,2,'Monitor feature variation, held-out metrics and a downstream probe. A low training distance can coexist with uninformative latents.',['lejepa','sadl']),
        node('keep','Evaluate learned encoder','end',5,0,2,'Freeze the encoder for a comparable probe or explicitly choose a fine-tuning protocol.',['vjepa','vjepa2'])
      ],edges:[
        edge('sample-guess','sample','guess','Choose context and prediction locations','next',2,'ijepa','vjepa'),
        edge('guess-compare','guess','compare','Supply predicted features','next',2,'ijepa','vjepa2'),
        edge('compare-update','compare','update','Compute and backpropagate loss','next',2,'ijepa','vjepa2'),
        edge('sample-gather','sample','gather','Encode the full observation in parallel','next',3,'ijepa','vjepa2'),
        edge('gather-compare','gather','compare','Use detached reference features','next',3,'ijepa','vjepa2'),
        edge('update-teacher','update','assign-ema','Use the new online parameters','next',4,'ij-code','vjepa2'),
        edge('teacher-quality','assign-ema','quality','Inspect the checkpoint on evaluation steps','next',5,'vjepa2','sadl'),
        edge('quality-repeat','quality','sample','Continue training if scheduled','retry',5,'ij-code','vjepa2'),
        edge('quality-finish','quality','keep','Evaluate at the end or selected checkpoint','decision',5,'vjepa','vjepa2')
      ]},
    notes:[
      note(3,'Where masking happens','The student sees visible tokens only. Build target embeddings by encoding the complete observation and then selecting the supervised positions. In ordinary video masking, context may be available on either side of a masked position.','ijepa','vjepa'),
      note(4,'Variants change the update','V-JEPA 2.1 extends supervision to visible and masked positions and selected intermediate layers. LeJEPA uses explicit Gaussian regularization with no teacher update.','vjepa21','lejepa'),
      note(5,'When loss looks deceptively good','A constant encoder and a predictor that emits the same constant can make a basic predictive loss vanish. Check embedding rank and downstream quality on held-out data.','lejepa','sadl')
    ]
  };

  const id = value => ({type:'identifier',value});
  const op = value => ({type:'operator',value});
  const num = value => ({type:'number',value});
  const label = value => ({type:'label',value});
  const group = (type, ...children) => ({type,children});
  const row = (...items) => group('row',...items);
  const sub = (base, index) => group('sub',base,index);
  const parens = (...items) => row(op('('),...items,op(')'));
  const norm = (items, order, power) => group(power ? 'subsup' : 'sub', row(op('‖'),...items,op('‖')),num(order),...(power ? [num(power)] : []));
  const eq = (id, at, label, plain, expression, ...sources) => ({id,at,label,plain,expression,sources});
  const sym = (symbol, at, detail, ...sources) => ({symbol,at,detail,sources});
  const zHat = id('ẑ');
  const loss = index => sub(id('ℒ'),label(index));
  const equations = {
    id:'objectives',intent:'formalism',title:'The objective in symbols',key:'Compare prediction with a target embedding',
    summary:'Start with a schematic latent-distance objective. Expand for variant-specific distances, the teacher update and LeJEPA’s regularization.',
    sources:['ijepa','ij-code','vjepa2','vjepa21','lejepa'],
    data:{equations:[
      eq('latent-distance',2,'Masked JEPA regression · schematic','Prediction loss equals the distance D between the predicted feature and the stop-gradient target feature.',
        row(loss('pred'),op('='),id('D'),parens(zHat,op(','),label('sg'),parens(id('z')))),'ijepa','vjepa2'),
      eq('ijepa-loss',3,'I-JEPA paper · squared feature distance','I-JEPA averages over M target blocks the sum of squared L2 feature errors at positions j in B_i.',
        row(loss('I'),op('='),group('frac',num('1'),id('M')),group('under',op('∑'),id('i')),group('under',op('∑'),row(id('j'),op('∈'),sub(id('B'),id('i')))),norm([sub(zHat,row(id('i'),id('j'))),op('−'),sub(id('z'),id('j'))],'2','2')),'ijepa'),
      eq('vjepa-loss',4,'V-JEPA 2 pretraining · masked L1 distance','V-JEPA 2 averages the L1 prediction distance over indices j in the masked target set M.',
        row(loss('V'),op('='),group('frac',num('1'),row(op('|'),id('M'),op('|'))),group('under',op('∑'),row(id('j'),op('∈'),id('M'))),norm([sub(zHat,id('j')),op('−'),label('sg'),parens(sub(id('z'),id('j')))],'1')),'vjepa2'),
      eq('ema-update',4,'EMA target update','Teacher weights become tau times the previous teacher weights plus one minus tau times the new online weights.',
        row(id('θ̄'),op('←'),id('τ'),id('θ̄'),op('+'),parens(num('1'),op('−'),id('τ')),id('θ')),'ijepa','ij-code','vjepa2'),
      eq('sigreg',5,'LeJEPA · schematic rescaling','Total loss equals predictive loss plus lambda times Sketched Isotropic Gaussian Regularization on batch embeddings Z.',
        row(id('ℒ'),op('='),loss('predict'),op('+'),id('λ'),label('SIGReg'),parens(id('Z'))),'lejepa')
    ],symbols:[
      sym('ẑ, z',3,'Predicted target embedding and the reference target embedding. They occupy the same feature space.','ijepa','vjepa2'),
      sym('D, sg',3,'Variant-specific distance and stop-gradient. Stop-gradient retains the target value while blocking its derivative.','ijepa','vjepa2'),
      sym('Bᵢ, j',3,'I-JEPA target block i and the selected token location j within that block. Here M is the number of target blocks.','ijepa'),
      sym('M, |M|',4,'For the video equation, the set of missing token positions and the number of positions in that set.','vjepa2'),
      sym('θ, θ̄, τ',4,'Online weights, teacher weights and EMA momentum, respectively. Momentum can vary over training.','ij-code','vjepa2'),
      sym('λ, Z',5,'A schematic regularizer weight and a batch of embeddings. The paper gives its own loss normalization and weighting.','lejepa')
    ]},
    notes:[
      note(3,'Paper and released code','I-JEPA’s paper describes squared L2 distance. The official training code normalizes teacher outputs and computes SmoothL1. Choose the version explicitly when reproducing either.','ijepa','ij-code'),
      note(4,'Gradient and EMA are separate','Detach the numerical target used in the loss. Update online weights with the optimizer, then assign teacher weights using EMA. Mean conventions may differ between the paper’s notation and code.','ij-code','vjepa2'),
      note(5,'Densification and regularization','V-JEPA 2.1 adds visible-token targets and intermediate-layer supervision. LeJEPA uses a different prediction-plus-regularization recipe whose isotropic Gaussian target addresses the constant-embedding solution under its stated assumptions.','vjepa21','lejepa')
    ]
  };

  const code = {
    id:'implementation',intent:'implementation',title:'Implementation walkthrough',key:'Start with a frozen encoder and a held-out probe',
    summary:'The examples are explanatory pseudocode. The linked implementations provide exact preprocessing, checkpoints, data configuration and training details.',
    sources:['ijepa','ij-code','vjepa2','vjepa21','v2-code','v2-notebook','lej-code','lewm-code','tj-code'],
    data:{blocks:[
      block('code',2,'Feature extraction with official V-JEPA 2.1 components',
        'processor ← official V-JEPA 2 preprocessor\nencoder ← V-JEPA 2.1 ViT-B/16 checkpoint (384 pixels)\nframes ← sample a short owned video per checkpoint recipe\ntokens ← encoder(processor(frames)), evaluation mode\nrecord(tokens.shape, dtype, latency, peak memory)',['v2-code','v2-notebook','vjepa21'],{language:'pseudocode',links:[{label:'Official demo notebook',url:'https://github.com/facebookresearch/vjepa2/blob/main/vjepa2_demo.ipynb'}]}),
      block('paragraph',3,'Reproduce the inputs',
        'Begin with the smallest official 2.1 encoder and batch size one. Preserve frame sampling, color handling and the published transform. Record checkpoint revision, hardware, precision and observed memory. Evaluate a frozen probe on held-out videos as a first transfer test.',['v2-code','vjepa21']),
      block('code',4,'One reference training iteration',
        'C, M ← sample context and target positions\ncontext ← online_encoder(gather_patches(observation, C))\nreference ← gather(detach(teacher(full_observation)), M)\nprediction ← predictor(context, target_positions=M)\nloss ← version_specific_latent_distance(prediction, reference)\noptimizer_step(loss, online_encoder, predictor)\nteacher ← ema(previous_teacher, new_online_weights, momentum)',['ijepa','ij-code','vjepa2'],{language:'pseudocode'}),
      block('list',5,'Choose a codebase for the experiment',[
        'Official I-JEPA code is archived. Check the noncommercial terms and the actual SmoothL1 target path if you want implementation fidelity.',
        'For official V-JEPA 2.1, inspect and pin the source revision and checkpoint before using Torch Hub. Install its video decoding and PyTorch dependencies in an isolated environment.',
        'For a compact planning test, use LeWorldModel’s simulation configuration and recorded trajectories. For tabular transfer, use T-JEPA’s fixed public-data splits and compare the same holdout against a supervised baseline.'
      ],['ij-code','v2-code','lewm-code','tj-code'],{
        links:[{label:'I-JEPA training source',url:'https://github.com/facebookresearch/ijepa/blob/main/src/train.py'},
          {label:'LeWorldModel simulation code',url:'https://github.com/lucas-maes/le-wm'},
          {label:'T-JEPA benchmarks',url:'https://github.com/jose-melo/t-jepa'}]}),
      block('paragraph',5,'Evaluation checklist',
        'Record model and dataset terms separately. Keep test videos, trajectories or tabular entities isolated from training. Track variation across samples as well as probe accuracy, latency and memory. Compare multiple seeds if adapting the training objective.',['v2-code','lej-code','lewm-code','tj-code'])
    ]},
    notes:[
      note(4,'Compute budget','I-JEPA reports training ViT-H/14 on ImageNet in under 72 hours using 16 A100 GPUs. A short frozen-encoder inference test answers a different question from reproducing pretraining.','ijepa','v2-code'),
      note(5,'Status of the examples','The application displays pseudocode and links. No training run, checkpoint load or downstream benchmark accompanies this report.','v2-code','lewm-code')
    ]
  };

  const variants = {
    id:'variants',intent:'comparison',title:'What changes across JEPA variants',key:'Images, video, action traces and regularization',
    summary:'Compare the target, training data and intended use. Architecture changes and benchmark values belong to each paper’s setting.',
    sources:['ijepa','ij-code','vjepa','vjepa2','vjepa21','lejepa','lewm','tjepa','v2-code'],
    data:{columns:[
      {id:'target',label:'Prediction target',at:2},{id:'data',label:'Training data',at:2},
      {id:'signal',label:'Learning signal',at:3},{id:'use',label:'Example use',at:4}
    ],rows:[
      {id:'i',label:'I-JEPA',at:2,cells:{target:'Image-block embeddings',data:'Unlabeled images, including ImageNet-1K',signal:'EMA teacher and masked regression',use:'Frozen visual probes'},sources:['ijepa','ij-code']},
      {id:'v',label:'V-JEPA',at:2,cells:{target:'Masked space-time block embeddings',data:'Public video clips',signal:'Teacher-based latent feature prediction',use:'Motion recognition and downstream image features'},sources:['vjepa']},
      {id:'v2',label:'V-JEPA 2',at:3,cells:{target:'Masked video features',data:'Over 1M hours of videos plus image data',signal:'Masked latent L1 and progressive scale',use:'Video understanding and action anticipation'},sources:['vjepa2']},
      {id:'v21',label:'V-JEPA 2.1',at:3,cells:{target:'Visible and masked dense features across layers',data:'Video and expanded image mix with separate tokenizers',signal:'Dense and intermediate-layer supervision',use:'Local scene understanding, depth and dense video features'},sources:['vjepa21','v2-code']},
      {id:'ac',label:'V-JEPA 2-AC',at:4,cells:{target:'Future latent features given actions and robot state',data:'Less than 62 hours of relevant DROID robot video',signal:'Frozen video encoder; one-step and rollout losses',use:'Short-horizon goal-conditioned planning'},sources:['vjepa2']},
      {id:'le',label:'LeJEPA',at:4,cells:{target:'Related-view embeddings',data:'Image datasets in reported experiments',signal:'Predictive loss plus SIGReg; no EMA teacher',use:'Learning stable frozen representations'},sources:['lejepa']},
      {id:'lewm',label:'LeWorldModel',at:5,cells:{target:'Next latent given the action',data:'Offline observation–action trajectories',signal:'End-to-end prediction and Gaussian regularization',use:'Compact simulation-based planning'},sources:['lewm']},
      {id:'tjepa',label:'T-JEPA',at:5,cells:{target:'Embeddings of tabular column subsets',data:'Unlabeled rows from tabular datasets',signal:'Mask feature subsets with a tabular architecture',use:'Regression or classification with downstream labels'},sources:['tjepa']}
    ]},
    notes:[
      note(3,'Video masks versus future prediction','Masked video pretraining can use observations on both sides of the masked interval. Action-conditioned forecasting uses an explicitly causal input context and candidate actions.','vjepa','vjepa2'),
      note(4,'Pretraining and control serve different goals','A dense visual encoder can support a probe for depth or motion. A controller still needs an action-conditioned dynamics model or an action policy and evaluation in its target setting.','vjepa2','vjepa21'),
      note(5,'How to compare compute','Track encoder size separately from predictor size, checkpoint precision, clip length and downstream compute. Single-GPU simulation evidence applies to the evaluated LeWorldModel settings.','v2-code','lewm')
    ]
  };

  const history = {
    id:'milestones',intent:'chronology',title:'JEPA research and releases',key:'From a 2022 proposal to December 2026 experiments',
    summary:'A chronology of primary papers and releases. The newest entries carry preprint or release labels so readers can trace the claims back to their source.',
    sources:['proposal','ijepa','vjepa','vjepa2','lejepa','wm','lewm','vjepa21','v2-code','robjepa','lajepa','sadl','badas','badas-model','post-control','roll'],
    data:{entries:[
      entry('proposal',4,'2022-06-27','preprint','LeCun proposes a modular world-model framework','The position paper describes joint embeddings, optional uncertainty latents and hierarchical prediction at multiple timescales.','proposal'),
      entry('ij',2,'2023-01-19','published','I-JEPA image paper appears','The January paper later appeared at CVPR 2023. Image pretraining predicts embeddings of large spatial targets from a distributed context.','ijepa'),
      entry('vj',3,'2024-02-15','published','V-JEPA extends feature prediction to video','Space-time block masks support latent feature prediction on unlabeled video. The paper evaluates frozen visual features.','vjepa'),
      entry('v2',2,'2025-06-11','preprint','V-JEPA 2 adds a robot-action branch','The action-conditioned stage uses a small recorded-robot dataset relative to its video pretraining corpus.','vjepa2'),
      entry('le',3,'2025-11-11','preprint','LeJEPA proposes SIGReg','Predictive learning and a distribution regularizer provide an alternative to the EMA-teacher recipe.','lejepa'),
      entry('wm',5,'2025-12-30','preprint','JEPA-WMs studies planning design choices','The authors vary the representation, objectives and planner for navigation and manipulation. Check protocol details before generalizing.','wm'),
      entry('lewm',4,'2026-03-13','preprint','LeWorldModel learns compact latent dynamics','The authors train a roughly 15M-parameter system end to end from pixels and actions and compare planning on their benchmark tasks.','lewm'),
      entry('v21',2,'2026-03-15','preprint','V-JEPA 2.1 reports dense feature supervision','The paper dates to March 15 and the official repository records the March 16 public release.','vjepa21','v2-code'),
      entry('robo',4,'2026-10-07','preprint','RoboJEPA tests scaling across embodiments','A frozen V-JEPA 2.1 encoder provides features while predictor capacity scales across the reported multi-embodiment data.','robjepa'),
      entry('la',4,'2026-11-05','preprint','La-JEPA tests compact action policies','The learned policy emits actions at inference. Its training uses future latent features to shape representations.','lajepa'),
      entry('sadl',5,'2026-11-16','preprint','SADL studies encoder collapse','The authors report lower collapse rates in their evaluated seed runs after adding a representation-supply objective.','sadl'),
      entry('badas',3,'2026-12-02','released','Empiric Earth releases BADAS 3 weights','The company provides a driving-domain model card and reports its own trajectory evaluation. This is a concrete specialized release.','badas','badas-model'),
      entry('objective',5,'2026-12-17','preprint','A study post-trains world models for control','Capuano and colleagues test an objective focused on the quality of decisions made with a trained dynamics model.','post-control'),
      entry('roll',2,'2026-12-22','preprint','Roll-JEPA tests a compact policy in simulation','The authors report results across 40 LIBERO tasks. Treat this very recent report as a simulation result from the authors.','roll')
    ]},
    notes:[
      note(3,'Two kinds of December news','BADAS 3 is a released checkpoint for a specific driving domain. Roll-JEPA is a new paper reporting simulation results. The two support different kinds of follow-up.','badas-model','roll'),
      note(5,'What to compare in the next release','Check task, observation and action interfaces, training budget, seeds and evaluation environment. Verify whether papers also release a checkpoint and reproduction configuration.','wm','post-control','roll')
    ]
  };

  const actionFlow = {
    id:'planning',intent:'procedure',title:'V-JEPA 2-AC planning loop',key:'Observe → imagine actions → score the goal → replan',
    summary:'A separate action-conditioned predictor rolls candidate commands forward in latent space. It scores the predicted feature against a goal image and updates the plan after a real observation.',
    sources:['vjepa2','demo','ranking','intact'],
    data:{groups:[],alternative:'Encode the current observation and goal. Roll candidate actions through the frozen-feature dynamics model. Score candidate outcomes, choose an action prefix and observe again. Candidate score quality needs its own evaluation.',
      nodes:[
        node('observe','Observe and encode','start',2,0,0,'Encode the current observation using the frozen video encoder and read the robot state.',control),
        node('rollout','Roll candidate actions','step',2,1,0,'The learned predictor imagines terminal features for sampled action sequences conditioned on observed state.',control),
        node('score','Score latent goal distance','decision',2,2,0,'The goal image is encoded separately. Compare each imagined terminal feature with the goal embedding.',control),
        node('execute','Execute a short prefix','step',2,2,1,'Choose part of the optimized candidate, execute it and collect new observations for replanning.',control),
        node('goal','Encode the goal image','step',3,0,1,'The goal is a visual target in the studied setup. The goal embedding supplies the comparison reference.',control),
        node('refit','Refit action candidates','step',4,1,1,'Cross-entropy method (CEM) samples candidate sequences and refits the proposal toward low-cost candidates.',control),
        node('refresh','Reobserve or finish','decision',5,2,2,'Replanning uses actual observations to correct the next plan. Look separately at ranking of candidates and realized task outcomes.',['vjepa2','ranking'])
      ],edges:[
        edge('observe-roll','observe','rollout','Supply current latent and robot state','next',2,'vjepa2'),
        edge('roll-score','rollout','score','Supply imagined terminal embeddings','next',2,'vjepa2'),
        edge('score-execute','score','execute','Choose action prefix','decision',2,'vjepa2'),
        edge('goal-score','goal','score','Supply goal embedding','next',3,'vjepa2'),
        edge('score-refit','score','refit','Use lower-cost candidates','next',4,'vjepa2'),
        edge('refit-roll','refit','rollout','Repeat candidate search','retry',4,'vjepa2'),
        edge('execute-refresh','execute','refresh','Use actual outcome','next',5,'vjepa2'),
        edge('refresh-observe','refresh','observe','Replan from the resulting state','retry',5,'vjepa2','ranking')
      ]},
    notes:[
      note(3,'Training happens first','V-JEPA 2-AC learns the dynamics predictor on recorded DROID action and state sequences, using a frozen video encoder and losses on teacher-forced and rollout predictions.','vjepa2'),
      note(4,'A policy is another option','INTACT experiments include a learned intent-to-action actor. Its policy and planning comparisons are separate experiments with their own tasks and action interfaces.','vjepa2','intact'),
      note(5,'A successful episode can hide ranking failures','Search and repeated replanning can produce a successful episode even if the model’s best-scored candidate is weak in isolation. Measure each separately, especially for new viewpoints and actions.','ranking','vjepa2')
    ]
  };

  const practice = {
    id:'practice',intent:'explanation',title:'What teams have tried',key:'Frozen features, latent control and domain-specific models',
    summary:'The strongest starting points are released visual features and tightly scoped experiments. Evidence for general planning depends heavily on how actions, observations and success are measured.',
    sources:['demo','wm','wm-code','lewm','lewm-code','tjepa','tj-code','ranking','intact','intact-zero','badas','badas-model','roll'],
    data:{blocks:[
      block('paragraph',2,'Reuse an encoder or train the dynamics',
        'JEPA-WMs varies representation, objective and planner under shared control tasks and publishes its configs. LeWorldModel learns both representation and action dynamics from pixels on smaller simulation tasks. These are different starting points for a reproduction.',['wm','wm-code','lewm','lewm-code']),
      block('paragraph',3,'Try a different data modality',
        'T-JEPA masks tabular feature subsets and predicts their representations. Use the author benchmark on public rows, keeping related rows in the same split. Compare a frozen probe or fine-tuned head against a supervised tree baseline under the same split.',['tjepa','tj-code']),
      block('paragraph',3,'Look at the driving domain',
        'Empiric Earth released BADAS 3 in December with weights and a model card for video-based driving tasks. Inspect the company’s train-from-scratch comparison and the conditions under which off-the-shelf visual features transfer.',['badas','badas-model']),
      block('paragraph',4,'Try to falsify the planner’s ranking',
        'Zhang and Li tested whether latent scores identified successful actions in released models. Evaluate whether a better score predicts a better realized outcome on held-out trajectories, in addition to recording overall task success.',['ranking']),
      block('paragraph',4,'Compare the demonstration to the claim',
        'Meta shows goal-image robot experiments. The INTACT-Zero team shows simulation-to-real bimanual demonstrations. Use these as evidence that authors demonstrated the depicted tasks. General reliability needs controlled task suites and repeat runs.',['demo','intact','intact-zero'],{links:[
          {label:'Meta project demonstrations',url:'https://ai.meta.com/research/vjepa'},
          {label:'INTACT-Zero project demonstrations',url:'https://roboparty.github.io/INTACT-Zero/'}]}),
      block('paragraph',5,'Read recent simulation results with their protocol',
        'Roll-JEPA reports 96.7% success on the authors’ 40-task LIBERO simulation evaluation and uses expert action supervision. Check the task suites, trial procedure and inference parameter definition before comparing to other policies or any real-robot result.',['roll'])
    ]},
    notes:[
      note(4,'A useful test for visual features','Check performance on the intended task with groups held out, and inspect failures with occlusion, viewpoint shifts or similar-looking states that require different actions.','wm','ranking'),
      note(5,'What current evidence supports','Predictive representations can support useful transfer and particular control experiments. A plan can fail because important details disappear in the representation, rollouts accumulate error or action labels and observations differ from training.','wm','ranking','lewm')
    ]
  };

  attach(jepa, [diagram,training,equations,code,variants,history,actionFlow,practice], {
    architecture:[[20,17,695,485],530], 'train-loop':[[735,305,615,375],488],
    objectives:[[20,520,350,327],400], implementation:[[386,520,329,327],410],
    variants:[[735,699,615,390],470], milestones:[[510,865,205,274],405],
    planning:[[20,1158,695,230],475], practice:[[735,1107,615,281],460]
  });
  const panelsById = new Map(jepa.panels.map(item => [item.id,item]));
  jepa.panels = jepa.readingOrder.map(panelId => panelsById.get(panelId));
  REPORTS.push(jepa);
}
