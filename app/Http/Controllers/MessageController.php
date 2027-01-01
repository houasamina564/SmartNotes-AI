<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MessageController extends Controller
{
    public function index(Request $request, ?User $user = null)
    {
        $me = $request->user()->id;
        abort_if($user?->id === $me, 404);

        return Inertia::render('messages', [
            'users' => User::whereKeyNot($me)->orderBy('name')->get(['id', 'name']),
            'selected' => $user?->only('id', 'name'),
            'messages' => $user
                ? Message::where(fn ($q) => $q->where('sender_id', $me)->where('receiver_id', $user->id))
                    ->orWhere(fn ($q) => $q->where('sender_id', $user->id)->where('receiver_id', $me))
                    ->orderBy('id')->get()
                : [],
        ]);
    }

    public function store(Request $request, User $user)
    {
        abort_if($user->id === $request->user()->id, 404);

        $data = $request->validate(['body' => 'required|string|max:2000']);

        Message::create($data + ['sender_id' => $request->user()->id, 'receiver_id' => $user->id]);

        return back();
    }
}
