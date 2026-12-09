<?php
namespace App\Http\Controllers;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
class AssistanceController extends Controller {
    public function index(Request $request) {
        $q = DB::table('assistance_tickets')->join('users', 'users.id', '=', 'assistance_tickets.user_id')
            ->select('assistance_tickets.*', 'users.name as auteur', 'users.role as role');
        if (!$request->user()->isAdmin()) $q->where('assistance_tickets.user_id', $request->user()->id);
        return response()->json($q->orderByDesc('assistance_tickets.id')->get());
    }
    public function store(Request $request) {
        abort_unless(in_array($request->user()->role, ['organisateur', 'prestataire'], true), 403);
        $data = $request->validate(['type'=>'required|in:Question,Réclamation,Autre', 'sujet'=>'required|string|max:150', 'message'=>'required|string|max:5000']);
        $id = DB::table('assistance_tickets')->insertGetId($data + ['user_id'=>$request->user()->id, 'created_at'=>now(), 'updated_at'=>now()]);
        return response()->json(['id'=>$id], 201);
    }
    public function repondre(Request $request, int $id) {
        abort_unless($request->user()->isAdmin(), 403);
        abort_unless(DB::table('assistance_tickets')->where('id',$id)->exists(),404);
        $data = $request->validate(['reponse'=>'required|string|max:5000']);
        DB::table('assistance_tickets')->where('id',$id)->update($data + ['repondu_at'=>now(),'updated_at'=>now()]);
        return response()->json(['ok'=>true]);
    }
}
