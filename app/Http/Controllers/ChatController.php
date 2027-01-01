<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;

class ChatController extends Controller
{
    public function users(Request $request)
    {
        $unread = Message::where('receiver_id', $request->user()->id)->whereNull('read_at')
            ->selectRaw('sender_id, count(*) as total')->groupBy('sender_id')->pluck('total', 'sender_id');

        return User::whereKeyNot($request->user()->id)->orderBy('name')->get()->map(fn (User $u) => [
            'id' => $u->id,
            'unread' => (int) ($unread[$u->id] ?? 0),
            'name' => $u->name,
            'admin' => ($u->getAttributes()['role'] ?? null) === 'admin' || ! empty($u->getAttributes()['is_admin']),
        ]);
    }

    public function show(Request $request, User $user)
    {
        $me = $request->user()->id;

        Message::where('sender_id', $user->id)->where('receiver_id', $me)->whereNull('read_at')->update(['read_at' => now()]);

        return Message::where(fn ($q) => $q->where('sender_id', $me)->where('receiver_id', $user->id))
            ->orWhere(fn ($q) => $q->where('sender_id', $user->id)->where('receiver_id', $me))
            ->orderBy('id')->get();
    }

    public function store(Request $request, User $user)
    {
        abort_if($user->id === $request->user()->id, 404);

        $data = $request->validate(['body' => 'required|string|max:2000']);

        return Message::create($data + ['sender_id' => $request->user()->id, 'receiver_id' => $user->id]);
    }
}
