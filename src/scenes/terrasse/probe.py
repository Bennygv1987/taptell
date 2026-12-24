import os,sys; P=os.path.dirname(os.path.abspath(__file__))+'/'; R=sys.argv[sys.argv.index('--')+1]
exec(open(P+'teile.py').read())
day(.72); go=lambda n:shot(R+n+'.png',1200,24)
an('basis'); go('a0'); an('basis','deck_hell','front_hell','m1','m2','m3','m4','glas_g','sicht_g','stufe_hell','montage','monteur'); go('a1')
an('basis','deck_wpc','front_wpc','m1','m2','lamr_g','lam_g1','palette','leut1','leut2'); go('a2'); an('basis','alt'); go('a3'); an('basis','neu'); go('a4'); an('basis','deck_dunkel','front_dunkel','m1','m2','schirm'); go('a5')
an('basis','wiese'); go('a6'); an('basis','unterbau'); go('a7')
dusk(); glow(.55,0,0); an('basis','deck_dunkel','front_dunkel','m1','m2','m3','lamr_g','lam_g1','laternen','lichter','sicht_g','stufe_dunkel'); go('a8')
